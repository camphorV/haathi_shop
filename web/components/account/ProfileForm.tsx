'use client';

import { useActionState } from 'react';
import { updateProfileAction } from '@/app/actions';
import { Button, Input } from '@/components/ui';

export function ProfileForm({
  initialCompany,
  initialPhone,
}: {
  initialCompany: string;
  initialPhone: string;
}) {
  const [state, formAction, isPending] = useActionState(updateProfileAction, null);

  return (
    <form action={formAction} className="space-y-4">
      {state && (
        <div
          role={state.ok ? 'status' : 'alert'}
          className={`rounded-lg border p-3 text-xs font-medium ${
            state.ok
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
              : 'border-red-300 bg-red-50 text-red-900'
          }`}
        >
          {state.message}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Company / Operator" name="company" defaultValue={initialCompany} />
        <Input label="Contact Phone" name="phone" defaultValue={initialPhone} />
      </div>
      <Button type="submit" variant="secondary" size="md" disabled={isPending}>
        {isPending ? 'Saving...' : 'Save procurement details'}
      </Button>
    </form>
  );
}
