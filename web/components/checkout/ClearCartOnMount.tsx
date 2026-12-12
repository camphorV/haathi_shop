'use client';

import { useEffect } from 'react';
import { clearCartAction } from '@/app/actions';

export function ClearCartOnMount() {
  useEffect(() => {
    void clearCartAction();
  }, []);

  return null;
}
