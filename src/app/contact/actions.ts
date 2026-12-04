'use server';

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'arrivelink@gmail.com';
const FROM_EMAIL = 'ArriveLink <noreply@arrivelink.app>';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function submitContactForm(formData: FormData) {
  const name = (formData.get('name') as string | null)?.trim() ?? '';
  const email = (formData.get('email') as string | null)?.trim() ?? '';
  const company = (formData.get('company') as string | null)?.trim() ?? '';
  const subject = (formData.get('subject') as string | null)?.trim() || 'Operator Enquiry';
  const message = (formData.get('message') as string | null)?.trim() ?? '';

  if (!name) return { error: 'Name is required' };
  if (!email) return { error: 'Email is required' };
  if (!message) return { error: 'Message is required' };
  if (!RESEND_API_KEY) return { error: 'Email service not configured' };

  const rows = [
    `<tr><td style="padding:6px 12px 6px 0;font-weight:600;">Name</td><td>${escapeHtml(name)}</td></tr>`,
    `<tr><td style="padding:6px 12px 6px 0;font-weight:600;">Email</td><td>${escapeHtml(email)}</td></tr>`,
    `<tr><td style="padding:6px 12px 6px 0;font-weight:600;">Company</td><td>${escapeHtml(company || 'N/A')}</td></tr>`,
    `<tr><td style="padding:6px 12px 6px 0;font-weight:600;">Subject</td><td>${escapeHtml(subject)}</td></tr>`,
    `<tr><td style="padding:6px 12px 6px 0;font-weight:600;vertical-align:top;">Message</td><td style="white-space:pre-wrap;">${escapeHtml(message)}</td></tr>`,
  ].join('');
  const html = `<html><body style="font-family:sans-serif;color:#1a1a1a;"><h2>ArriveLink - New Contact Submission</h2><table>${rows}</table></body></html>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [ADMIN_EMAIL],
        reply_to: email,
        subject: `Contact: ${subject}`,
        html,
      }),
    });
    if (!res.ok) {
      const errorText = await res.text();
      console.error('[contact] Resend failed:', res.status, errorText);
      return { error: 'Failed to send. Please try again.' };
    }
    return { success: true };
  } catch (err) {
    console.error('[contact] Error sending email:', err);
    return { error: 'Something went wrong. Please try again.' };
  }
}
