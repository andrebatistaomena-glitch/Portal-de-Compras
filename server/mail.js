import nodemailer from "nodemailer";

function getTransport() {
  const host = process.env.SMTP_HOST;
  if (!host) return null;
  const port = Number(process.env.SMTP_PORT || 587);
  const secure =
    process.env.SMTP_SECURE === "true" || process.env.SMTP_SECURE === "1";
  const user = process.env.SMTP_USER || "";
  const pass = process.env.SMTP_PASS || "";
  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: user ? { user, pass } : undefined,
  });
}

/**
 * @returns {{ ok: true } | { ok: false, error: string }}
 */
export async function sendPasswordResetEmail({ to, resetUrl }) {
  const transport = getTransport();
  const from =
    process.env.MAIL_FROM || process.env.SMTP_USER || "noreply@localhost";

  const subject = "Certa Procurement — redefinição de senha";
  const text = [
    "Recebemos um pedido para redefinir a sua senha no Certa Procurement.",
    "",
    `Abra o link abaixo (válido por 1 hora):`,
    resetUrl,
    "",
    "Se não foi você, ignore este e-mail.",
  ].join("\n");

  const html = `
  <p>Recebemos um pedido para redefinir a sua senha no <strong>Certa Procurement</strong>.</p>
  <p><a href="${resetUrl}">Redefinir senha</a></p>
  <p style="color:#64748b;font-size:13px;">O link expira em 1 hora. Se não foi você, ignore este e-mail.</p>
  `.trim();

  if (!transport) {
    return { ok: false, error: "SMTP não configurado (defina SMTP_HOST, etc.)" };
  }

  try {
    await transport.sendMail({
      from,
      to,
      subject,
      text,
      html,
    });
    return { ok: true };
  } catch (e) {
    console.error("Erro ao enviar e-mail:", e.message);
    return { ok: false, error: e.message || "Falha ao enviar e-mail" };
  }
}

export function isSmtpConfigured() {
  return Boolean(process.env.SMTP_HOST);
}
