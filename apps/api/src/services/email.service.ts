
import nodemailer from "nodemailer";
import type { SendMailOptions, Transporter } from "nodemailer";

interface EmailInput {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
}

let transporter: Transporter | null = null;

const getTransporter = (): Transporter => {
  if (transporter) {
    return transporter;
  }

  const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_SECURE,
    SMTP_USER,
    SMTP_PASSWORD,
    EMAIL_FROM,
  } = process.env;

  if (
    !SMTP_HOST ||
    !SMTP_PORT ||
    !SMTP_USER ||
    !SMTP_PASSWORD ||
    !EMAIL_FROM
  ) {
    throw new Error("SMTP environment configuration is incomplete.");
  }

  const port = Number(SMTP_PORT);

  if (!Number.isInteger(port) || port <= 0) {
    throw new Error("Invalid SMTP port configuration.");
  }

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: SMTP_SECURE === "true",
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASSWORD,
    },
  });

  return transporter;
};

export const sendEmail = async (
  input: EmailInput,
): Promise<{ messageId: string }> => {
  const mailer = getTransporter();

  const mailOptions: SendMailOptions = {
    from: process.env.EMAIL_FROM,
    to: input.to,
    subject: input.subject,
    text: input.text,
    ...(input.html ? { html: input.html } : {}),
    ...(input.replyTo ? { replyTo: input.replyTo } : {}),
  };

  const result = await mailer.sendMail(mailOptions);

  return {
    messageId: result.messageId,
  };
};

export const verifyEmailConnection = async (): Promise<boolean> => {
  const mailer = getTransporter();

  await mailer.verify();

  return true;
};
