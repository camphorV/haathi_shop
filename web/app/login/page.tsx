'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useActionState } from 'react';
import { loginAction } from '@/app/actions';
import { Button, Input } from '@/components/ui';

function LoginForm() {
  const searchParams = useSearchParams();
  const next = searchParams.get('next') ?? '/account';
  const [state, formAction, isPending] = useActionState(loginAction, null);

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
      <h1 className="text-2xl font-extrabold text-[#0f233d]">Buyer Portal Sign In</h1>
      <p className="mt-1 text-sm text-slate-600">
        Access saved equipment, reservation deposits, and order history.
      </p>

      {state && !state.ok && (
        <div role="alert" className="mt-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-900">
          {state.message}
        </div>
      )}

      <form action={formAction} className="mt-6 space-y-4">
        <input type="hidden" name="next" value={next} />
        <Input label="Email or Username" name="email" type="text" required autoComplete="email" />
        <Input
          label="Password"
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete="current-password"
        />
        <Button type="submit" variant="primary" size="lg" disabled={isPending} className="w-full">
          {isPending ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-600">
        New procurement buyer?{' '}
        <Link href="/register" className="font-semibold text-[#c8102e] underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="mx-auto h-72 max-w-md animate-pulse rounded-2xl bg-slate-200" />}>
      <LoginForm />
    </Suspense>
  );
}
