function first(v: string | string[] | undefined): string | undefined {
  if (Array.isArray(v)) return v[0];
  return v;
}

import { ResetPasswordForm } from './reset-password-form';

export const dynamic = 'force-dynamic';

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams?: Promise<{
    role?: string | string[];
    service?: string | string[];
    recovery?: string | string[];
    error?: string | string[];
  }>;
}) {
  const sp = (await searchParams) ?? {};
  const role = first(sp.role);
  const service = first(sp.service);

  return (
    <ResetPasswordForm
      agentMode={role === 'agent'}
      adminMode={role === 'admin'}
      recoveryFailed={first(sp.recovery) === 'failed' || Boolean(first(sp.error))}
      service={
        service === 'real_estate' ||
        service === 'travel' ||
        service === 'construction' ||
        service === 'interior_design'
          ? service
          : undefined
      }
    />
  );
}
