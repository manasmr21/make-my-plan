import { getCloudflareContext } from '@opennextjs/cloudflare';
import type { SendPlanEmailOptions } from './planMailer.ts';

interface ApplicationEmailBinding {
  send(message: {
    from: { email: string; name: string };
    to: string;
    replyTo?: string;
    subject: string;
    text: string;
    html: string;
    attachments?: {
      filename: string;
      content: Uint8Array;
      type: string;
      disposition: 'attachment';
    }[];
  }): Promise<{ messageId: string }>;
}

interface ApplicationEmailEnv {
  MMP_APPLICATION_EMAIL?: ApplicationEmailBinding;
  MMP_EMAIL_FROM?: string;
  MMP_EMAIL_TO?: string;
}

export function getCloudflarePlanEmailOptions(): SendPlanEmailOptions | undefined {
  let env: ApplicationEmailEnv;
  try {
    env = getCloudflareContext().env as ApplicationEmailEnv;
  } catch {
    // The Next.js development server and standalone Node deployments use SMTP.
    return undefined;
  }

  const binding = env.MMP_APPLICATION_EMAIL;
  const fromEmail = env.MMP_EMAIL_FROM?.trim() ?? '';
  const toEmail = env.MMP_EMAIL_TO?.trim() ?? '';
  const addresses = { fromEmail, toEmail };
  if (!binding) return { addresses };

  return {
    addresses,
    transport: {
      async sendMail({ to, replyTo, subject, text, html, attachments }) {
        try {
          return await binding.send({
            from: { email: fromEmail, name: 'Make My Plan' },
            to,
            replyTo,
            subject,
            text,
            html,
            attachments: attachments?.map(({ filename, content, contentType }) => ({
              filename,
              content,
              type: contentType,
              disposition: 'attachment',
            })),
          });
        } catch (error) {
          const code = error instanceof Error && 'code' in error ? error.code : undefined;
          if (typeof code === 'string' && /^E_[A-Z_]+$/.test(code)) {
            console.error('Cloudflare application email failed', code);
          }
          throw new Error('Cloudflare application email failed');
        }
      },
    },
  };
}
