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
  const fullName = escapeTemplateValue(input.fullName);
  const inquiryType = escapeTemplateValue(input.inquiryType);
  const { data, error } = await resend.emails.send(
    {
      from,
      to: [input.email],
      subject: "We've received your inquiry | Charis Consult",
      html: `
        <!doctype html>
        <html lang="en">
          <body style="margin:0;padding:0;background-color:#f4f6f5;color:#1f2a24;font-family:Arial,Helvetica,sans-serif;">
            <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
              Your message has reached the Charis Consult team.
            </div>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f6f5;">
              <tr>
                <td align="center" style="padding:36px 16px;">
                  <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:#ffffff;border:1px solid #e8ece9;border-radius:12px;">
                    <tr>
                      <td style="padding:26px 36px;border-bottom:1px solid #edf0ed;">
                        <img src="https://dotcharisconsult.com/images/charis-consult-email-logo.png" alt="Charis Consult" width="190" style="display:block;width:190px;max-width:100%;height:auto;border:0;">
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:36px;">
                        <p style="margin:0 0 12px;color:#4a9c7a;font-size:12px;font-weight:700;letter-spacing:1.2px;">MESSAGE RECEIVED</p>
                        <h1 style="margin:0 0 20px;color:#1f2a24;font-size:27px;line-height:1.3;font-weight:700;">We've received your inquiry.</h1>
                        <p style="margin:0 0 14px;font-size:16px;line-height:1.6;">Hello ${fullName},</p>
                        <p style="margin:0 0 24px;color:#465149;font-size:15px;line-height:1.7;">
                          Thank you for contacting Charis Consult. Your message has been received, and our team will review it and follow up as soon as possible.
                        </p>
                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f8f7f3;border-left:3px solid #be6427;">
                          <tr>
                            <td style="padding:16px 18px;">
                              <p style="margin:0 0 5px;color:#68736c;font-size:12px;font-weight:700;letter-spacing:.5px;">YOUR INQUIRY</p>
                              <p style="margin:0;color:#1f2a24;font-size:15px;line-height:1.5;">${inquiryType}</p>
                            </td>
                          </tr>
                        </table>
                        <p style="margin:24px 0 0;color:#465149;font-size:14px;line-height:1.7;">
                          If you have more details to share, simply reply to this email or contact us at
                          <a href="mailto:info@dotcharisconsult.com" style="color:#a94f1c;text-decoration:underline;">info@dotcharisconsult.com</a>.
                        </p>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:20px 36px;background-color:#f8f7f3;border-top:1px solid #edf0ed;">
                        <p style="margin:0;color:#68736c;font-size:12px;line-height:1.6;">
                          Charis Consult<br>
                          <a href="https://dotcharisconsult.com" style="color:#a94f1c;text-decoration:none;">dotcharisconsult.com</a>
                        </p>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </body>
        </html>
      `,
      text: [
        `Hello ${input.fullName},`,
        '',
        'Thank you for contacting Charis Consult. Your message has been received, and our team will review it and follow up as soon as possible.',
        '',
        `Inquiry type: ${input.inquiryType}`,
        '',
        'If you have more details to share, reply to this email or contact info@dotcharisconsult.com.',
        '',
        'Charis Consult',
        'https://dotcharisconsult.com',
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
