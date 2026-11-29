import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

/**
 * Outbound email over SMTP (works with Gmail/Workspace app passwords, Zoho,
 * Resend/SES/Postmark SMTP, …). Configured only through environment
 * variables. When SMTP isn't configured, messages are logged to the server
 * console instead and `sent: false` is returned so callers can record it.
 */
export type Mail = { to: string; subject: string; text: string; html: string; replyTo?: string };
export type MailResult = { sent: true; id: string } | { sent: false; reason: string };

let transporter: Transporter | null = null;

function getTransport() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  if (!transporter) {
    const port = Number(SMTP_PORT || 587);
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
  }
  return transporter;
}

/** True when outbound email is configured (used to set honest expectations in the UI). */
export function mailConfigured() {
  const { SMTP_HOST, SMTP_USER, SMTP_PASS } = process.env;
  return Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS && (process.env.MAIL_FROM || SMTP_USER));
}

export async function sendMail(mail: Mail): Promise<MailResult> {
  const transport = getTransport();
  const from = process.env.MAIL_FROM || process.env.SMTP_USER;
  if (!transport || !from) {
    console.info(`[mail] SMTP not configured — not sent.\n  to: ${mail.to}\n  subject: ${mail.subject}\n${mail.text}`);
    return { sent: false, reason: "SMTP not configured — message logged to the server console" };
  }
  try {
    const info = await transport.sendMail({ from, ...mail });
    return { sent: true, id: info.messageId };
  } catch (err) {
    const reason = err instanceof Error ? err.message : "unknown error";
    console.error(`[mail] send failed: ${reason}`);
    return { sent: false, reason };
  }
}

export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
