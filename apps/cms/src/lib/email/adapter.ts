import { nodemailerAdapter } from "@payloadcms/email-nodemailer";

type EmailSettings = {
  EMAIL_FROM_ADDRESS: string;
  EMAIL_FROM_NAME: string;
  SMTP_HOST?: string;
  SMTP_PORT: number;
  SMTP_USER?: string;
  SMTP_PASS?: string;
};

export const createEmailAdapter = (settings: EmailSettings) => {
  if (!settings.SMTP_HOST) {
    return undefined;
  }

  return nodemailerAdapter({
    defaultFromAddress: settings.EMAIL_FROM_ADDRESS,
    defaultFromName: settings.EMAIL_FROM_NAME,
    transportOptions: {
      host: settings.SMTP_HOST,
      port: settings.SMTP_PORT,
      secure: settings.SMTP_PORT === 465,
      auth: settings.SMTP_USER ? { user: settings.SMTP_USER, pass: settings.SMTP_PASS } : undefined,
    },
  });
};
