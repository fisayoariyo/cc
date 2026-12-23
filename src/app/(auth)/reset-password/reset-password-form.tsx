'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { humanizeAuthError } from '@/lib/supabase/auth-errors';
import {
  AGENT_AUTH_CONTENT_WIDTH,
  AgentAuthShell,
  CLIENT_AUTH_CONTENT_WIDTH,
  type AuthShellVariant,
} from '@/components/auth/AgentAuthShell';
import { AgentBackButton } from '@/components/auth/agent-auth-page-body';
import { AgentFormFeedback } from '@/components/auth/agent-form-feedback';
import {
  AGENT_FIELD_BLOCK,
  AGENT_FIELD_CLASS,
  AGENT_FIELD_ERROR,
  AGENT_FORM_STACK,
  AGENT_LABEL_CLASS,
  AGENT_PRIMARY_BTN,
} from '@/components/auth/agent-auth-styles';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/components/ui/utils';
import { createClient as createSupabaseClient, type SupabaseClient } from '@supabase/supabase-js';

export function ResetPasswordForm({
  agentMode = false,
  adminMode = false,
  recoveryFailed = false,
  service,
}: {
  agentMode?: boolean;
  adminMode?: boolean;
  recoveryFailed?: boolean;
  service?: 'travel' | 'real_estate' | 'construction' | 'interior_design';
}) {
  const [supabase, setSupabase] = useState<SupabaseClient | null>(null);
  const recoveryToken = useRef<string | null>(null);
  const [ready, setReady] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [passwordUpdated, setPasswordUpdated] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [toast, setToast] = useState<{ variant: 'error'; message: string } | null>(null);
  const [mismatch, setMismatch] = useState(false);

  const shellVariant: AuthShellVariant = agentMode ? 'agent' : adminMode ? 'admin' : service ?? 'generic';
  const backHref = agentMode
    ? '/reset-password/verify?role=agent'
    : adminMode
      ? '/admin/login'
      : service
        ? `/login?role=client&service=${service}`
        : '/login';
  const loginHref = agentMode
    ? '/login?role=agent'
    : adminMode
      ? '/admin/login'
      : service
        ? `/login?role=client&service=${service}`
        : '/login';
  const successLoginHref = `${loginHref}${loginHref.includes('?') ? '&' : '?'}message=${encodeURIComponent(
    'Password updated successfully. Please sign in.',
  )}`;
  const requestLinkHref = adminMode
    ? '/forgot-password?role=admin'
    : service
      ? `/forgot-password?role=client&service=${service}`
      : '/forgot-password';

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    if (recoveryFailed || hash.has('error') || hash.has('error_code')) {
      setSessionError('This reset link could not be verified.');
      setReady(true);
      return;
    }
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      setSessionError('Configuration missing. Please contact support.');
      setReady(true);
      return;
    }
    const token = hash.get('recovery_token');
    if (token) {
      recoveryToken.current = token;
      setSupabase(createSupabaseClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        {
          auth: {
            storageKey: 'password-recovery',
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false,
          },
        },
      ));
      setReady(true);
      return;
    }
    setSupabase(createClient());
  }, [recoveryFailed]);

  useEffect(() => {
    if (!supabase || recoveryToken.current) return;
    void (async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        setSessionError('This reset link could not be verified.');
      }
      setReady(true);
    })();
  }, [supabase]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!ready || pending || sessionError) return;
    setMismatch(false);
    setSessionError(null);
    setToast(null);
    setPasswordUpdated(false);

    if (password.length < 6) {
      setToast({ variant: 'error', message: 'Password must be at least 6 characters.' });
      return;
    }
    if (password !== confirmPassword) {
      setMismatch(true);
      return;
    }
    if (!supabase) {
      setToast({ variant: 'error', message: 'Configuration missing. Please contact support.' });
      return;
    }

    setPending(true);
    try {
      if (recoveryToken.current) {
        const { data, error } = await supabase.auth.verifyOtp({
          token_hash: recoveryToken.current,
          type: 'recovery',
        });
        if (error || !data.session) {
          if (error?.name === 'AuthRetryableFetchError') {
            setToast({ variant: 'error', message: 'Could not verify the link right now. Try again.' });
          } else {
            setSessionError('This reset link could not be verified.');
          }
          return;
        }
        recoveryToken.current = null;
        window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
      }

      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setToast({ variant: 'error', message: humanizeAuthError(updateError.message) });
        return;
      }

      setPasswordUpdated(true);
    } catch {
      setToast({ variant: 'error', message: 'Could not update your password right now. Try again.' });
    } finally {
      setPending(false);
    }
  }

  return (
    <AgentAuthShell
      title="Reset password"
      variant={shellVariant}
      description={agentMode ? 'Choose a new password for your account.' : 'Create your password and confirm it.'}
      visualTitle={agentMode ? 'Set a fresh password and continue' : undefined}
      visualCopy={
        agentMode
          ? 'Protect your Charis Consult account with a new password and return to your dashboard flow.'
          : undefined
      }
      agentAuthMobile={agentMode || adminMode}
      contentWidthClass={agentMode || adminMode ? AGENT_AUTH_CONTENT_WIDTH : CLIENT_AUTH_CONTENT_WIDTH}
      footerMode={agentMode ? 'pinned' : undefined}
      actions={
        agentMode ? (
          passwordUpdated ? (
            <Button asChild className={AGENT_PRIMARY_BTN}>
              <Link href={successLoginHref}>Continue to sign in</Link>
            </Button>
          ) : (
            <>
              {toast ? <AgentFormFeedback variant={toast.variant}>{toast.message}</AgentFormFeedback> : null}
              {sessionError && !toast ? <AgentFormFeedback>{sessionError}</AgentFormFeedback> : null}
              <Button
                type="submit"
                form="reset-form"
                className={AGENT_PRIMARY_BTN}
                disabled={!ready || pending || Boolean(sessionError)}
              >
                {pending ? 'Updating...' : 'Continue'}
              </Button>
              <AgentBackButton href={backHref} />
            </>
          )
        ) : undefined
      }
    >
      {agentMode ? (
        passwordUpdated ? (
          <AgentFormFeedback variant="success">Your password was changed successfully.</AgentFormFeedback>
        ) : (
          <form id="reset-form" onSubmit={(e) => void onSubmit(e)} className={AGENT_FORM_STACK}>
            <div className={AGENT_FIELD_BLOCK}>
              <Label htmlFor="password" className={AGENT_LABEL_CLASS}>
                Create your password
              </Label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9ca3af]" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Write your password here"
                  className={cn(AGENT_FIELD_CLASS, 'pl-10 pr-10')}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9ca3af]"
                  onClick={() => setShowPassword((value) => !value)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className={AGENT_FIELD_BLOCK}>
              <Label htmlFor="confirm-password" className={AGENT_LABEL_CLASS}>
                Confirm password
              </Label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9ca3af]" />
                <Input
                  id="confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setMismatch(false);
                  }}
                  placeholder="Confirm your password"
                  className={cn(AGENT_FIELD_CLASS, 'pl-10 pr-10', mismatch && 'border-red-400')}
                />
                <button
                  type="button"
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9ca3af]"
                  onClick={() => setShowConfirmPassword((value) => !value)}
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {mismatch ? (
                <p className={AGENT_FIELD_ERROR} role="alert">
                  Password doesn&apos;t match
                </p>
              ) : null}
            </div>
          </form>
        )
      ) : (
        <div className="space-y-5">
          {passwordUpdated ? (
            <div
              role="status"
              className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950"
            >
              <div>
                <h2 className="text-lg font-semibold">Password changed successfully</h2>
                <p className="mt-1 text-sm leading-6">You can now sign in with your new password.</p>
              </div>
              <Button asChild className={AGENT_PRIMARY_BTN}>
                <Link href={successLoginHref}>Continue to sign in</Link>
              </Button>
            </div>
          ) : (
            <>
              {sessionError ? (
                <AgentFormFeedback>
                  <p>
                    {sessionError}{' '}
                    <Link href={requestLinkHref} className="underline">
                      Request a new link
                    </Link>
                    {'.'}
                  </p>
                </AgentFormFeedback>
              ) : null}
              {toast ? <AgentFormFeedback variant={toast.variant}>{toast.message}</AgentFormFeedback> : null}
              <form onSubmit={(e) => void onSubmit(e)} className="space-y-4 lg:space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="password">Create your password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setToast(null);
                      }}
                      placeholder="Enter a new password"
                      className={cn(
                        'h-12 rounded-[18px] border-[#94a3b8] bg-white px-4 pr-12 text-base text-[#111827] placeholder:text-[#64748b] focus-visible:border-[#3B0063] focus-visible:ring-[#3B0063]/30',
                        mismatch && 'border-red-400',
                      )}
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6b7280] transition hover:text-[#111827]"
                      onClick={() => setShowPassword((value) => !value)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm password</Label>
                  <div className="relative">
                    <Input
                      id="confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setMismatch(false);
                        setToast(null);
                      }}
                      placeholder="Confirm your new password"
                      className={cn(
                        'h-12 rounded-[18px] border-[#94a3b8] bg-white px-4 pr-12 text-base text-[#111827] placeholder:text-[#64748b] focus-visible:border-[#3B0063] focus-visible:ring-[#3B0063]/30',
                        mismatch && 'border-red-400',
                      )}
                    />
                    <button
                      type="button"
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6b7280] transition hover:text-[#111827]"
                      onClick={() => setShowConfirmPassword((value) => !value)}
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {mismatch ? <p className="text-sm text-destructive">Password doesn&apos;t match</p> : null}
                </div>
                <Button
                  type="submit"
                  className={AGENT_PRIMARY_BTN}
                  disabled={!ready || pending || Boolean(sessionError)}
                >
                  {pending ? 'Updating...' : 'Continue'}
                </Button>
              </form>
            </>
          )}
        </div>
      )}
    </AgentAuthShell>
  );
}
