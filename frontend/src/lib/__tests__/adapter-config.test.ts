import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';

import type { SiteConfig } from '../../types/mmp.ts';

const CONFIG_KEYS = [
  'NEXT_PUBLIC_MMP_KYC_ENDPOINT',
  'NEXT_PUBLIC_MMP_ESIGN_ENDPOINT',
  'NEXT_PUBLIC_MMP_PAYMENT_ENDPOINT',
  'NEXT_PUBLIC_MMP_RECORD_ENDPOINT',
] as const;

function loadConfiguration(overrides: Partial<Record<(typeof CONFIG_KEYS)[number], string>> = {}) {
  const env: NodeJS.ProcessEnv = { ...process.env, NODE_NO_WARNINGS: '1' };
  for (const key of CONFIG_KEYS) delete env[key];

  const site = new URL('../../config/site.ts', import.meta.url).href;
  const tracking = new URL('../tracking.ts', import.meta.url).href;
  const script = `
    import { CFG, LIVE } from ${JSON.stringify(site)};
    import { STORAGE_KEYS } from ${JSON.stringify(tracking)};
    process.stdout.write(JSON.stringify({ CFG, LIVE, STORAGE_KEYS }));
  `;
  const output = execFileSync(process.execPath, ['--input-type=module', '--eval', script], {
    encoding: 'utf8',
    env: { ...env, ...overrides },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  return JSON.parse(output) as {
    CFG: SiteConfig;
    LIVE: { kyc: boolean; esign: boolean; pay: boolean };
    STORAGE_KEYS: { onboarding: string; registerB: string };
  };
}

test('keeps demo mode and the original onboarding and Register B storage keys with empty configuration', () => {
  const demo = loadConfiguration();
  assert.deepEqual(demo.LIVE, { kyc: false, esign: false, pay: false });
  assert.equal(demo.STORAGE_KEYS.onboarding, 'mmp-onboarding-v1');
  assert.equal(demo.STORAGE_KEYS.registerB, 'mmp-onboarding-v1-register-b');
});

test('isolates live progress by provider URLs and resumes it with the same configuration', () => {
  const urls = {
    NEXT_PUBLIC_MMP_KYC_ENDPOINT: ' https://staging.example.test/kyc ',
    NEXT_PUBLIC_MMP_ESIGN_ENDPOINT: 'https://staging.example.test/esign',
    NEXT_PUBLIC_MMP_PAYMENT_ENDPOINT: 'https://staging.example.test/payment',
    NEXT_PUBLIC_MMP_RECORD_ENDPOINT: 'https://staging.example.test/events',
  };
  const staging = loadConfiguration(urls);
  assert.equal(staging.CFG.kycEndpoint, urls.NEXT_PUBLIC_MMP_KYC_ENDPOINT.trim());
  assert.equal(staging.CFG.endpoint, urls.NEXT_PUBLIC_MMP_RECORD_ENDPOINT);
  assert.deepEqual(staging.LIVE, { kyc: true, esign: true, pay: true });
  assert.deepEqual(staging.STORAGE_KEYS, loadConfiguration(urls).STORAGE_KEYS);
  assert.notEqual(staging.STORAGE_KEYS.onboarding, 'mmp-onboarding-v1');
  assert.notEqual(staging.STORAGE_KEYS.registerB, 'mmp-onboarding-v1-register-b');

  const different = loadConfiguration({ ...urls, NEXT_PUBLIC_MMP_PAYMENT_ENDPOINT: 'https://other.example.test/payment' });
  assert.notEqual(staging.STORAGE_KEYS.onboarding, different.STORAGE_KEYS.onboarding);
  assert.notEqual(staging.STORAGE_KEYS.registerB, different.STORAGE_KEYS.registerB);
});

test('allows staged KYC on its own and requires the preceding live adapter for eSign and payment', () => {
  const kyc = loadConfiguration({ NEXT_PUBLIC_MMP_KYC_ENDPOINT: 'https://staging.example.test/kyc' });
  assert.deepEqual(kyc.LIVE, { kyc: true, esign: false, pay: false });
  assert.throws(() => loadConfiguration({ NEXT_PUBLIC_MMP_ESIGN_ENDPOINT: 'https://staging.example.test/esign' }), /Live eSign requires a KYC adapter/);
  assert.throws(() => loadConfiguration({ NEXT_PUBLIC_MMP_PAYMENT_ENDPOINT: 'https://staging.example.test/payment' }), /Live payment requires an eSign adapter/);
});

test('rejects adapter URLs using HTTP or embedded credentials', () => {
  for (const endpoint of ['http://staging.example.test/kyc', 'https://test:secret@staging.example.test/kyc']) {
    assert.throws(() => loadConfiguration({ NEXT_PUBLIC_MMP_KYC_ENDPOINT: endpoint }), /NEXT_PUBLIC_MMP_KYC_ENDPOINT must be a public HTTPS adapter URL/);
  }
});
