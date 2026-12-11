import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getAgentPostAuthPath } from '@/lib/agent-onboarding';
import { applyLoginContextParams } from '@/lib/auth/login-redirect';

function loginErrorRedirect(origin: string, error: string, next = '/dashboard') {
  const login = new URL('/login', origin);
  login.searchParams.set('error', error);
  login.searchParams.set('next', next);
  applyLoginContextParams(login, next);
  return NextResponse.redirect(login);
}

/**
 * Supabase email confirmation / OAuth redirects here with ?code=… (PKCE).
 * Add these patterns to Supabase → Authentication → URL Configuration → Redirect URLs:
 *   http://localhost:3000/auth/callback*
 *   https://your-domain.com/auth/callback*
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = url.origin;
  const code = url.searchParams.get('code');
  const isPasswordRecovery = url.searchParams.get('flow') === 'password-recovery';
  const fallbackNext = isPasswordRecovery ? '/reset-password' : '/dashboard';
  const nextRaw = url.searchParams.get('next') ?? fallbackNext;
  const safeNext = nextRaw.startsWith('/') && !nextRaw.startsWith('//') ? nextRaw : fallbackNext;
  const next =
    isPasswordRecovery && !safeNext.startsWith('/reset-password') ? fallbackNext : safeNext;
  const redirectToNext = () => NextResponse.redirect(new URL(next, origin));
  const redirectRecoveryFailure = () => {
    const destination = new URL(next, origin);
    destination.searchParams.set('recovery', 'failed');
    return NextResponse.redirect(destination);
  };

  const err =
    url.searchParams.get('error_description') ?? url.searchParams.get('error');
  if (err) {
    return isPasswordRecovery ? redirectRecoveryFailure() : loginErrorRedirect(origin, err, next);
  }

  if (code) {
    const supabase = await createClient();
    if (!supabase) {
      return isPasswordRecovery
        ? redirectRecoveryFailure()
        : loginErrorRedirect(origin, 'Authentication is not configured.', next);
    }
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      if (isPasswordRecovery) {
        return redirectToNext();
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role, status, onboarding_step')
          .eq('id', user.id)
          .maybeSingle();

        if (profile?.role === 'admin') {
          return NextResponse.redirect(new URL('/admin', origin));
        }

        if (profile?.role === 'agent') {
          return NextResponse.redirect(
            new URL(
              getAgentPostAuthPath(profile ?? { status: 'pending', onboarding_step: 'location' }),
              origin,
            ),
          );
        }
      }

      return NextResponse.redirect(new URL(next, origin));
    }
    return isPasswordRecovery
      ? redirectRecoveryFailure()
      : loginErrorRedirect(origin, error.message, next);
  }

  if (isPasswordRecovery) {
    return redirectRecoveryFailure();
  }

  return loginErrorRedirect(
    origin,
    'Missing confirmation code. Try signing in with your email and password.',
    next,
  );
}
