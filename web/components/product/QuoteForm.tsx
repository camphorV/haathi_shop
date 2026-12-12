'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { submitEnquiryAction, type ActionState } from '@/app/actions';
import { Button, Input, Select, Textarea } from '@/components/ui';
import { enquiryFormSchema, type EnquiryFormValues } from '@/lib/enquiry-schema';

export function QuoteForm({
  productSlug,
  productName,
}: {
  productSlug: string;
  productName: string;
}) {
  const [serverResult, setServerResult] = useState<ActionState | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquiryFormSchema),
    defaultValues: {
      name: '',
      email: '',
      company: '',
      phone: '',
      type: 'quote',
      message: `Requesting a binding quote and inspection schedule for ${productName}.`,
    },
  });

  const onSubmit = (values: EnquiryFormValues) => {
    setServerResult(null);
    startTransition(async () => {
      const result = await submitEnquiryAction(productSlug, values);
      setServerResult(result);
      if (result.ok) {
        reset({
          name: '',
          email: '',
          company: '',
          phone: '',
          type: 'quote',
          message: '',
        });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {serverResult && (
        <div
          role={serverResult.ok ? 'status' : 'alert'}
          className={`rounded-lg border px-4 py-3 text-sm font-medium ${
            serverResult.ok
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
              : 'border-red-300 bg-red-50 text-red-900'
          }`}
        >
          {serverResult.message}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Full Name *"
          placeholder="A. Kulkarni"
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="Work Email *"
          type="email"
          placeholder="procurement@company.com"
          error={errors.email?.message}
          {...register('email')}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Company / Operator"
          placeholder="Apex Aviation or Port Logistics"
          error={errors.company?.message}
          {...register('company')}
        />
        <Input
          label="Phone"
          placeholder="+1 555 019 4200"
          error={errors.phone?.message}
          {...register('phone')}
        />
      </div>

      <Select label="Request Type" error={errors.type?.message} {...register('type')}>
        <option value="quote">Binding Quote & Configuration Sheet</option>
        <option value="viewing">On-Site / Dry-Dock Inspection Viewing</option>
      </Select>

      <Textarea
        label="Procurement Scope *"
        rows={4}
        error={errors.message?.message}
        {...register('message')}
      />

      <Button type="submit" variant="primary" size="lg" disabled={isPending} className="w-full">
        {isPending ? 'Submitting enquiry...' : 'Submit quote request'}
      </Button>
      <p className="text-xs text-slate-500">
        Validated by Zod + rate-limited in Strapi (max 5 requests per email per 10 minutes).
      </p>
    </form>
  );
}
