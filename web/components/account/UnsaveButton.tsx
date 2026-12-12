'use client';

import { useTransition } from 'react';
import { toggleSavedAction } from '@/app/actions';
import { Button } from '@/components/ui';

export function UnsaveButton({ documentId }: { documentId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={isPending}
      onClick={() => {
        startTransition(async () => {
          await toggleSavedAction(documentId);
        });
      }}
    >
      {isPending ? 'Removing...' : 'Remove'}
    </Button>
  );
}
