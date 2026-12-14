// Server-side email delivery for the enquiry form.
//
// Resend is used over raw SMTP because it is a plain HTTPS call (fast, works in
// serverless/edge runtimes) and its free tier covers far more than a contact
// form will ever send. The API key never reaches the browser: this module is
// only imported by a Server Action.
import { Resend } from "resend";

export type Enquiry = {
  fullName: string;
  email: string;
  targetCountry: string;
  service: string;
  locale: string;
};

// The inbox that receives enquiries. Override with CONTACT_TO_EMAIL without
// touching the code.
const TO_EMAIL = process.env.CONTACT_TO_EMAIL ?? "cdwebtintern06@gmail.com";

// Resend's shared sender works before a custom domain is verified. It can only
// deliver to the Resend account owner (sign up with the inbox above). Once a
// domain is verified, set CONTACT_FROM_EMAIL to e.g. "Built in Saudi <hello@builtinsaudi.com>".
const FROM_EMAIL =
  process.env.CONTACT_FROM_EMAIL ?? "Built in Saudi <onboarding@resend.dev>";

function getResend() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error(
      "RESEND_API_KEY is not set. Add it to .env.local (see .env.example).",
    );
  }
  return new Resend(apiKey);
}

function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char] ?? char,
  );
}

function row(label: string, value: string) {
  return `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #eee9dd;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#8a8578;vertical-align:top;width:38%">${escapeHtml(label)}</td>
      <td style="padding:10px 0;border-bottom:1px solid #eee9dd;font-size:15px;color:#151715;vertical-align:top">${value}</td>
    </tr>`;
}

function buildEmail(enquiry: Enquiry) {
  const received = new Date().toUTCString();
  const name = escapeHtml(enquiry.fullName);
  const email = escapeHtml(enquiry.email);
  const mailto = `mailto:${encodeURIComponent(enquiry.email)}?subject=${encodeURIComponent(
    `Re: your enquiry — Built in Saudi`,
  )}`;

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:32px 16px;background:#f4f1ea;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e6e1d6;border-radius:12px;overflow:hidden">
      <tr>
        <td style="background:#111514;padding:26px 30px;border-bottom:3px solid #c9a227">
          <div style="font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#c9a227">New enquiry</div>
          <div style="margin-top:6px;font-size:21px;font-weight:600;color:#ffffff">Built in Saudi</div>
        </td>
      </tr>
      <tr>
        <td style="padding:26px 30px">
          <div style="font-size:17px;font-weight:600;color:#151715;margin-bottom:4px">${name}</div>
          <a href="mailto:${escapeHtml(enquiry.email)}" style="font-size:14px;color:#9a7a12;text-decoration:none">${email}</a>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:22px;border-collapse:collapse">
            ${row("Full name", name)}
            ${row("Corporate email", `<a href="${escapeHtml(mailto)}" style="color:#151715;text-decoration:underline">${email}</a>`)}
            ${row("Target destination market", escapeHtml(enquiry.targetCountry))}
            ${row("Service scope", escapeHtml(enquiry.service))}
            ${row("Page locale", escapeHtml(enquiry.locale))}
            ${row("Received", received)}
          </table>
          <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:24px">
            <tr>
              <td style="border-radius:8px;background:#111514">
                <a href="${escapeHtml(mailto)}" style="display:inline-block;padding:13px 22px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#c9a227;text-decoration:none">Reply to ${name}</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 30px;background:#faf8f3;border-top:1px solid #eee9dd;font-size:12px;color:#8a8578">
          Sent from the contact form on builtinsaudi.com
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    "New enquiry — Built in Saudi",
    "",
    `Full name: ${enquiry.fullName}`,
    `Corporate email: ${enquiry.email}`,
    `Target destination market: ${enquiry.targetCountry}`,
    `Service scope: ${enquiry.service}`,
    `Page locale: ${enquiry.locale}`,
    `Received: ${received}`,
    "",
    `Reply directly to ${enquiry.email}`,
  ].join("\n");

  return { html, text };
}

export async function sendEnquiry(enquiry: Enquiry) {
  const { html, text } = buildEmail(enquiry);

  // Keep user-supplied values from breaking the subject header.
  const subjectName = enquiry.fullName.replace(/[\r\n]+/g, " ").slice(0, 80);
  const subjectMarket = enquiry.targetCountry
    .replace(/[\r\n]+/g, " ")
    .slice(0, 60);

  const { error } = await getResend().emails.send({
    from: FROM_EMAIL,
    to: TO_EMAIL,
    replyTo: enquiry.email,
    subject: `Website enquiry — ${subjectName} (${subjectMarket})`,
    html,
    text,
  });

  if (error) {
    throw new Error(`Resend rejected the email: ${error.message}`);
  }
}
