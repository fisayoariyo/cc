'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AgentFormFeedback } from '@/components/auth/agent-form-feedback';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { requestAdminPasswordReset, updateAdminProfile, type AdminSettingsState } from './actions';

export function AdminSettingsForm({
  fullName,
  phoneNumber,
  email,
}: {
  fullName: string;
  phoneNumber: string;
  email: string;
}) {
  const router = useRouter();
  const [profileState, profileAction, profilePending] = useActionState<AdminSettingsState, FormData>(
    updateAdminProfile,
    null,
  );
  const [passwordState, passwordAction, passwordPending] = useActionState<AdminSettingsState, FormData>(
    requestAdminPasswordReset,
    null,
  );

  useEffect(() => {
    if (profileState && 'success' in profileState) {
      router.refresh();
    }
  }, [profileState, router]);

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="space-y-5 rounded-2xl border border-[#ece8f2] bg-white p-5 shadow-sm sm:p-6">
        <div>
          <h2 className="text-lg font-semibold text-[#1f2a24]">Profile</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Update the contact details shown on your admin account.
          </p>
        </div>

        <form action={profileAction} className="space-y-4">
          {profileState && 'error' in profileState ? <AgentFormFeedback>{profileState.error}</AgentFormFeedback> : null}
          {profileState && 'success' in profileState ? (
            <AgentFormFeedback variant="success">{profileState.success}</AgentFormFeedback>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="admin-name">Full name</Label>
            <Input
              id="admin-name"
              name="full_name"
              autoComplete="name"
              defaultValue={fullName}
              maxLength={120}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="admin-phone">Phone number</Label>
            <Input
              id="admin-phone"
              name="phone_number"
              type="tel"
              autoComplete="tel"
              defaultValue={phoneNumber}
              maxLength={40}
              placeholder="Include your country code"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="admin-email">Sign-in email</Label>
            <Input id="admin-email" type="email" value={email} readOnly aria-describedby="admin-email-help" />
            <p id="admin-email-help" className="text-xs leading-5 text-muted-foreground">
              This email is used for sign-in and password reset.
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[#ece8f2] pt-4">
            <div>
              <p className="text-sm font-medium text-[#1f2a24]">Account role</p>
              <p className="text-xs text-muted-foreground">Administrator access is managed separately.</p>
            </div>
            <span className="rounded-full bg-[#4b2e6f]/10 px-3 py-1 text-xs font-medium text-[#4b2e6f]">
              Admin
            </span>
          </div>

          <Button type="submit" disabled={profilePending}>
            {profilePending ? 'Saving...' : 'Save profile'}
          </Button>
        </form>
      </section>

      <section className="space-y-5 rounded-2xl border border-[#ece8f2] bg-white p-5 shadow-sm sm:p-6">
        <div>
          <h2 className="text-lg font-semibold text-[#1f2a24]">Security</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Reset your password through a secure link sent to your sign-in email.
          </p>
        </div>

        <div className="rounded-xl bg-[#fbfafc] p-4">
          <p className="text-sm font-medium text-[#1f2a24]">Password reset</p>
          <p className="mt-1 break-all text-sm text-muted-foreground">{email || 'No sign-in email available'}</p>
        </div>

        {passwordState && 'error' in passwordState ? (
          <AgentFormFeedback>{passwordState.error}</AgentFormFeedback>
        ) : null}
        {passwordState && 'success' in passwordState ? (
          <AgentFormFeedback variant="success">{passwordState.success}</AgentFormFeedback>
        ) : null}

        <form action={passwordAction}>
          <Button type="submit" variant="outline" disabled={passwordPending || !email}>
            {passwordPending ? 'Sending link...' : 'Send password reset link'}
          </Button>
        </form>
      </section>
    </div>
  );
}
