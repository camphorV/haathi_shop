'use client';

import { Bookmark, Check, Info, Scale, ShoppingBag } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { addToCartAction, toggleSavedAction } from '@/app/actions';
import { Button, Modal } from '@/components/ui';
import { depositUsd, formatMoney } from '@/lib/currency';
import { useShopStore } from '@/lib/store';
import type { CurrencyRate, Product } from '@/lib/strapi/types';

export function ProductActions({
  product,
  initialSaved = false,
  rates = [],
}: {
  product: Product;
  initialSaved?: boolean;
  rates?: readonly CurrencyRate[];
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [termsOpen, setTermsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const currency = useShopStore((s) => s.currency);
  const compareSlugs = useShopStore((s) => s.compareSlugs);
  const toggleCompare = useShopStore((s) => s.toggleCompare);
  const recordViewed = useShopStore((s) => s.recordViewed);

  const isCompared = compareSlugs.includes(product.slug);
  const depositAmountUsd = depositUsd(product.priceUsd);

  useEffect(() => {
    recordViewed(product.slug);
  }, [product.slug, recordViewed]);

  const handleSave = () => {
    startTransition(async () => {
      const res = await toggleSavedAction(product.documentId);
      if (res.requiresAuth) {
        router.push(`/login?next=${encodeURIComponent(`/product/${product.slug}`)}`);
        return;
      }
      if (res.ok) {
        setSaved(res.saved);
      }
    });
  };

  return (
    <div className="space-y-3">
      {product.availability === 'available' ? (
        <form action={addToCartAction.bind(null, product.slug)}>
          <Button type="submit" variant="primary" size="lg" className="w-full">
            <ShoppingBag className="h-4 w-4" />
            Add to reservation cart ({formatMoney(depositAmountUsd, currency, rates)} deposit)
          </Button>
        </form>
      ) : (
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
          Asset currently {product.availability}. Submit a quote request below for sister-hull or next-build allocation.
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        <Button
          variant={isCompared ? 'secondary' : 'outline'}
          size="md"
          onClick={() => toggleCompare(product.slug)}
        >
          {isCompared ? <Check className="h-4 w-4" /> : <Scale className="h-4 w-4" />}
          {isCompared ? 'In compare matrix' : 'Compare'}
        </Button>
        <Button variant="outline" size="md" onClick={handleSave} disabled={isPending}>
          <Bookmark className={`h-4 w-4 ${saved ? 'fill-[#c8102e] text-[#c8102e]' : ''}`} />
          {saved ? 'Saved to account' : 'Save asset'}
        </Button>
      </div>

      <button
        type="button"
        onClick={() => setTermsOpen(true)}
        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#0f233d] underline-offset-2 hover:underline"
      >
        <Info className="h-3.5 w-3.5 text-[#c8102e]" />
        How the 5% capped reservation deposit works
      </button>

      <Modal
        open={termsOpen}
        onClose={() => setTermsOpen(false)}
        title="Refundable Reservation Deposit Policy"
      >
        <div className="space-y-3 text-sm leading-relaxed text-slate-600">
          <p>
            Heavy industrial equipment and vessels are never settled in full via card networks. HaathiShop places a{' '}
            <strong className="text-[#0f233d]">5% reservation deposit (capped at $25,000 USD per asset)</strong>{' '}
            through Stripe test-mode Checkout.
          </p>
          <p>
            Strapi recalculates the deposit strictly from its database on the server and locks this unit as{' '}
            <strong className="text-[#0f233d]">Reserved</strong> only after verifying the raw-body Stripe webhook signature.
          </p>
          <div className="rounded-lg bg-slate-50 p-3 font-mono text-xs text-[#0f233d]">
            Deposit for {product.name}: {formatMoney(depositAmountUsd, 'USD')} USD
          </div>
          <div className="pt-2 text-right">
            <Button variant="secondary" size="sm" onClick={() => setTermsOpen(false)}>
              Close
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
