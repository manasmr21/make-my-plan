import type { ReactNode } from 'react';
import { useOnboarding } from '@/context/OnboardingContext';
import { useToast } from '@/context/ToastContext';
import { buildAgreementHTML, buildReceiptHTML, buildReportHTML, openDocument } from '@/lib/documents';
import { documentBase } from '@/lib/formatters';
import { Button } from '../ui/Button';

const BUILD_DOCUMENT = {
  Agreement: buildAgreementHTML,
  receipt: buildReceiptHTML,
  report: buildReportHTML,
};

export function PlanDocumentButton({ document, primary, children }: {
  document: keyof typeof BUILD_DOCUMENT;
  primary?: boolean;
  children: ReactNode;
}) {
  const { d } = useOnboarding();
  const showToast = useToast();
  return (
    <Button variant={primary ? 'primary' : 'outline'} onClick={() => {
      if (document === 'receipt' && !d.paid) {
        showToast('Your receipt is ready once payment is received.');
        return;
      }
      openDocument(`${documentBase(d)}_${document}`, BUILD_DOCUMENT[document](d), showToast);
    }}>{children}</Button>
  );
}
