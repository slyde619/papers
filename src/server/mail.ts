import nodemailer, { type Transporter } from "nodemailer";

type Mail = { to: string; subject: string; text: string };

type MailCache = { transporter: Transporter | null };

const globalForMail = globalThis as typeof globalThis & { papersMail?: MailCache };
const cache = (globalForMail.papersMail ??= { transporter: null });

const from = () => process.env.MAIL_FROM ?? "Papers <papers@localhost>";

export const mailConfigured = () => Boolean(process.env.SMTP_HOST);

function transporter(): Transporter | null {
  const host = process.env.SMTP_HOST;
  if (!host) return null;
  if (cache.transporter) return cache.transporter;

  const port = Number(process.env.SMTP_PORT ?? 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  cache.transporter = nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
    ...(user ? { auth: { user, pass } } : {}),
  });
  return cache.transporter;
}

export async function sendMail({ to, subject, text }: Mail) {
  const transport = transporter();
  if (!transport) {
    console.info(`[papers] mail to ${to}: ${subject}\n${text}`);
    return;
  }
  try {
    const info = await transport.sendMail({ from: from(), to, subject, text });
    const rejected = info.rejected ?? [];
    if (rejected.length) console.error(`[papers] mail to ${to} rejected: ${rejected.join(", ")}`);
  } catch (error) {
    // Mail is best-effort: the receipt itself is already saved.
    console.error(`[papers] mail to ${to} failed`, error);
  }
}
