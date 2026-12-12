import Link from 'next/link';
import { buttonClasses } from '@/components/ui';

export default function CheckoutCancelledPage() {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
      <h1 className="text-2xl font-extrabold text-[#0f233d]">Reservation Checkout Cancelled</h1>
      <p className="mt-2 text-sm text-slate-600">
        No deposit charge was captured. Your queued assets remain in your cart.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/cart" className={buttonClasses('primary', 'md')}>
          Return to cart
        </Link>
        <Link href="/search" className={buttonClasses('outline', 'md')}>
          Browse fleet
        </Link>
      </div>
    </div>
  );
}
