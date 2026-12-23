# Password recovery

Deploy the application before changing the hosted Supabase **Reset Password** email template. In Supabase Authentication, paste the contents of `supabase/templates/recovery.html` into that template and set the subject to `Reset your Charis Consult password`.

In Authentication → URL Configuration, set the Site URL to the app's canonical origin and allow the app's `/reset-password` redirect URLs, including the role and service query parameters. For example, `https://your-domain.com/reset-password*` covers the current recovery destinations. Keep the existing callback allowlist entries for sign-up and links already sent.

If the SMTP provider rewrites links for click tracking, disable click tracking for auth emails so the link arrives intact.

Using a test account, request a new recovery email in one browser and open it in another browser profile. Confirm the link can be opened without consuming it, then submit a new password and sign in with it.
