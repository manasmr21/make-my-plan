import type { SiteConfig } from '../types/mmp.ts';

function httpsEndpoint(value: string | undefined, name: string): string {
  const endpoint = value?.trim();
  if (!endpoint) return '';

  const message = `${name} must be a public HTTPS adapter URL without credentials or a fragment.`;
  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    throw new Error(message);
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.hash) throw new Error(message);
  return url.href;
}

export const CFG: SiteConfig = {
  // HTTPS endpoint that receives every record as JSON: Register A (leads), Register B (clients) and click events.
  // The backend should also send the notification email to contacts@arthaadvisoryia.com on each submission.
  endpoint: httpsEndpoint(process.env.NEXT_PUBLIC_MMP_RECORD_ENDPOINT, 'NEXT_PUBLIC_MMP_RECORD_ENDPOINT'),
  // KRA KYC lookup (Artha Advisory is registered with NDML). POST {pan, name, dob} -> {status: 'complied' | 'not_complied'}
  kycEndpoint: httpsEndpoint(process.env.NEXT_PUBLIC_MMP_KYC_ENDPOINT, 'NEXT_PUBLIC_MMP_KYC_ENDPOINT'),
  // Payment adapter. POST {requestId, amount, breakup, record} -> {redirectUrl}. Return to /apply?payment=success or ?payment=failed.
  // POST {action: 'verify', requestId} -> {status: 'paid' | 'pending' | 'failed', ref?, mode?}.
  paymentEndpoint: httpsEndpoint(process.env.NEXT_PUBLIC_MMP_PAYMENT_ENDPOINT, 'NEXT_PUBLIC_MMP_PAYMENT_ENDPOINT'),
  fee: 1499,          // Make My Plan fee in rupees before GST.
  gstPct: 18,         // GST on advisory services
  gatewayPct: 0,      // Payment gateway charges passed on to the client, if any (% of fee + GST)
  surveyUrl: 'https://forms.gle/Wjzw8LFwzYLkM6PE9',
  reviewUrl: '',      // Google review link, if available
  agreementHTML: '',  // Paste the full client agreement in SEBI's prescribed format (HTML). Until then, the key terms are shown.
  // Model portfolio constituents from the Investment thesis, reviewed quarterly. Example: A: [{name:'Fund name', weight:60}]
  portfolios: { A: [], B: [], C: [], D: [], E: [], F: [], G: [], H: [] },
  // Monthly complaint data (SEBI format). Example: {month:'October 2026', rows:[[0,0,0,0,0,0],[0,0,0,0,0,0],[0,0,0,0,0,0]], impersonation:'Nil'}
  complaints: { month: '', rows: null, impersonation: '' },
};
export const LIVE = {
  kyc: Boolean(CFG.kycEndpoint),
  pay: Boolean(CFG.paymentEndpoint),
};

if (LIVE.pay && !LIVE.kyc) throw new Error('Live payment requires a KYC adapter. Set NEXT_PUBLIC_MMP_KYC_ENDPOINT.');
