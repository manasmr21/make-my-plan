import type { OnboardingData, TrafficSource } from '../../types/mmp.ts';
import type { ApplicationPdfOptions, ApplicationPdfResult } from '../../types/pdfEmail.ts';
import { buildApplicationPdf } from './applicationPdf.ts';

export async function downloadApplicationPdf(
  data: OnboardingData,
  source?: TrafficSource,
  options?: ApplicationPdfOptions,
): Promise<ApplicationPdfResult> {
  const result = await buildApplicationPdf(data, source, options);
  const blob = new Blob([new Uint8Array(result.bytes)], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);

  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = result.filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }

  return result;
}

