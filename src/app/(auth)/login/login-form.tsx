'use client';

import { useState } from 'react';
import { useActionState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { signIn, type SignInState } from './actions';
import { AGENT_AUTH_CONTENT_WIDTH, AgentAuthShell, type AuthShellVariant } from '@/components/auth/AgentAuthShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/components/ui/utils';
import { AgentAuthBackArrow } from '@/components/auth/agent-auth-back-arrow';
import { AgentFormFeedback } from '@/components/auth/agent-form-feedback';
import {
  AGENT_FIELD_BLOCK,
  AGENT_FIELD_CLASS,
  AGENT_FORM_STACK,
  AGENT_LABEL_CLASS,
  AGENT_PRIMARY_BTN,
  AGENT_SECONDARY_BTN,
} from '@/components/auth/agent-auth-styles';

const LOGIN_FORM_ID = 'portal-login-form';

const LOGIN_DESCRIPTION = {
  agent: 'Sign in to continue your agent onboarding or return to your dashboard.',
  travel: 'Sign in to manage your travel applications and track updates from your dashboard.',
  real_estate: 'Sign in to access saved properties, searches, and your real-estate dashboard.',
  construction: 'Sign in to follow construction requests, BOQ updates, and project milestones.',
  interior_design: 'Sign in to submit an interior design brief and follow updates from our team.',
} as const;

type ClientService = 'travel' | 'real_estate' | 'construction' | 'interior_design';

type LoginFormProps =
  | {
      nextPath: string | undefined;
      errorFromUrl: string | undefined;
      messageFromUrl: string | undefined;
      agentMode: true;
      service?: never;
    }
  | {
      nextPath: string | undefined;
      errorFromUrl: string | undefined;
      messageFromUrl: string | undefined;
      agentMode: false;
      service: ClientService;
    };

export function LoginForm(props: LoginFormProps) {
  const { nextPath, errorFromUrl, messageFromUrl } = props;
  const [state, formAction, isPending] = useActionState<SignInState, FormData>(signIn, null);
  const [showPassword, setShowPassword] = useState(false);

  const displayError = state?.error ?? errorFromUrl;
  const shellVariant: AuthShellVariant = props.agentMode ? 'agent' : props.service;
  const clientService = props.agentMode ? null : props.service;

  const forgotPasswordHref = props.agentMode
    ? '/forgot-password?role=agent'
    : `/forgot-password?role=client&service=${clientService}`;
  const registerHref = props.agentMode
    ? '/register?role=agent'
    : `/register?role=client&service=${clientService}`;

  const description = props.agentMode ? LOGIN_DESCRIPTION.agent : LOGIN_DESCRIPTION[props.service];

  const formFields = (
    <>
      <div className={AGENT_FIELD_BLOCK}>
        <Label htmlFor="email" className={AGENT_LABEL_CLASS}>
          Email
        </Label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="Enter your email here"
            className={cn(AGENT_FIELD_CLASS, 'pl-10')}
          />
        </div>
      </div>

      <div className={AGENT_FIELD_BLOCK}>
        <Label htmlFor="password" className={AGENT_LABEL_CLASS}>
          Password
        </Label>
        <div className="relative">
          <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            required
            placeholder="Write your password here"
            className={cn(AGENT_FIELD_CLASS, 'pl-10 pr-10')}
          />
          <button
            type="button"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
            onClick={() => setShowPassword((value) => !value)}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div className="text-right">
        <Link
          href={forgotPasswordHref}
          className="font-sans text-sm font-semibold text-[#3B0063] transition hover:text-[#2E004D]"
        >
          Forgot password?
        </Link>
      </div>
    </>
  );

  return (
    <AgentAuthShell
      title="Log in to your account"
      variant={shellVariant}
      description={description}
      visualTitle={props.agentMode ? 'Welcome back to Charis Consult agents' : undefined}
      visualCopy={
        props.agentMode
          ? 'Return to your onboarding status, update your review progress, and continue into your agent workspace once approved.'
          : undefined
      }
      leading={<AgentAuthBackArrow />}
      contentWidthClass={AGENT_AUTH_CONTENT_WIDTH}
      agentAuthMobile
      footerMode="inline"
      showMobileLogo={false}
      actions={
        <>
          {messageFromUrl ? <AgentFormFeedback variant="success">{messageFromUrl}</AgentFormFeedback> : null}
          {displayError ? <AgentFormFeedback>{displayError}</AgentFormFeedback> : null}
          <Button type="submit" form={LOGIN_FORM_ID} className={AGENT_PRIMARY_BTN} disabled={isPending}>
            {isPending ? 'Signing in...' : 'Continue'}
          </Button>
          <Button asChild variant="secondary" className={AGENT_SECONDARY_BTN}>
            <Link href={registerHref}>I don&apos;t have an account</Link>
          </Button>
        </>
      }
    >
      <form id={LOGIN_FORM_ID} action={formAction} className={AGENT_FORM_STACK}>
        {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}
        {formFields}
      </form>
    </AgentAuthShell>
  );
}
