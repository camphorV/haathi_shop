'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { registerAction } from '@/app/actions';
import { Button, Input } from '@/components/ui';

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(registerAction, null);

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
      <h1 className="text-2xl font-extrabold text-[#0f233d]">Create Procurement Account</h1>
      <p className="mt-1 text-sm text-slate-600">
        Register once to bookmark fleet assets and submit Stripe test-mode deposit holds.
      </p>

      {state && !state.ok && (
        <div role="alert" className="mt-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-900">
          {state.message}
        </div>
      )}

      <form action={formAction} className="mt-6 space-y-4">
        <Input label="Username" name="username" required minLength={3} />
        <Input label="Work Email" name="email" type="email" required autoComplete="email" />
        <Input
          label="Password"
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Company" name="company" placeholder="Optional" />
          <Input label="Phone" name="phone" placeholder="Optional" />
        </div>
        <Button type="submit" variant="primary" size="lg" disabled={isPending} className="w-full">
          {isPending ? 'Creating account...' : 'Create account'}
        </Button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-600">
        Already registered?{' '}
        <Link href="/login" className="font-semibold text-[#c8102e] underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
