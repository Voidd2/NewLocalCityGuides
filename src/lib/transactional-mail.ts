import "server-only";

type Mail = { to: string; subject: string; text: string };

// Development never contacts a mail service. Read the message in the server console.
const local = process.env.NODE_ENV === "development";

export function mailEnabled() {
  return local || !!(process.env.RESEND_API_KEY && process.env.CWS_MAIL_FROM);
}

// Never log the address, message or link outside development.
export async function sendMail({ to, subject, text }: Mail) {
  if (local) {
    console.info(`[local mail] ${to}\n${subject}\n\n${text}`);
    return;
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: "Bearer " + process.env.RESEND_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.CWS_MAIL_FROM, to: [to], subject, text }),
    redirect: "error", cache: "no-store", signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("mail_status_" + response.status);
}
