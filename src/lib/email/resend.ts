import { Resend } from 'resend';

const INQUIRY_TEMPLATE_ID = '1075229f-23c4-45fc-a0f7-11a08d4c3209';

function escapeTemplateValue(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export async function sendInquiryNotification(input: {
  inquiryId: string;
  fullName: string;
  email: string;
  phone: string | null;
  inquiryType: string;
  message: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('Inquiry email not sent: RESEND_API_KEY is not configured.');
    return;
  }

  const recipients = (process.env.INQUIRY_NOTIFICATION_EMAILS ??
    'ceo@dotcharisconsult.com,info@dotcharisconsult.com')
    .split(',')
    .map((address) => address.trim())
    .filter(Boolean);
  const from = process.env.INQUIRY_FROM_EMAIL ??
    'Charis Consult <support@dotcharisconsult.com>';

  if (recipients.length === 0) {
    console.error('Inquiry email not sent: no notification recipients are configured.');
    return;
  }

  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send(
    {
      from,
      to: recipients,
      replyTo: input.email,
      template: {
        id: process.env.RESEND_INQUIRY_TEMPLATE_ID ?? INQUIRY_TEMPLATE_ID,
        variables: {
          FULL_NAME: escapeTemplateValue(input.fullName),
          EMAIL_ADDRESS: escapeTemplateValue(input.email),
          PHONE_NUMBER: escapeTemplateValue(input.phone || 'Not provided'),
          INQUIRY_TYPE: escapeTemplateValue(input.inquiryType),
          MESSAGE: escapeTemplateValue(input.message),
        },
      },
    },
    { idempotencyKey: `website-inquiry/${input.inquiryId}` },
  );

  if (error) {
    console.error('Inquiry email send failed:', error.message);
    return;
  }

  console.info('Inquiry email sent through Resend:', data?.id);
}

export async function sendInquiryConfirmation(input: {
  inquiryId: string;
  fullName: string;
  email: string;
  inquiryType: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('Inquiry confirmation email not sent: RESEND_API_KEY is not configured.');
    return;
  }

  const from = process.env.INQUIRY_FROM_EMAIL ??
    'Charis Consult <support@dotcharisconsult.com>';
  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send(
    {
      from,
      to: [input.email],
      subject: 'We received your inquiry',
      text: [
        `Hello ${input.fullName},`,
        '',
        'Thank you for contacting Charis Consult. We have received your inquiry and our team will be in touch soon.',
        '',
        `Inquiry type: ${input.inquiryType}`,
        '',
        'Charis Consult',
      ].join('\n'),
    },
    { idempotencyKey: `website-inquiry-confirmation/${input.inquiryId}` },
  );

  if (error) {
    console.error('Inquiry confirmation email send failed:', error.message);
    return;
  }

  console.info('Inquiry confirmation email sent through Resend:', data?.id);
}
