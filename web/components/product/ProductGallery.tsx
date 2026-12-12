'use client';

import Image from 'next/image';
import { useState } from 'react';
import { mediaUrl } from '@/lib/strapi/client';
import type { StrapiMedia } from '@/lib/strapi/types';

export function ProductGallery({
  images,
  productName,
  imageCredit,
}: {
  images: readonly StrapiMedia[];
  productName: string;
  imageCredit?: string | null;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const current = images[selectedIndex] ?? images[0];
  const src = mediaUrl(current?.formats?.large?.url ?? current?.url);

  return (
    <div className="space-y-3">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
        {src ? (
          <Image
            src={src}
            alt={current?.alternativeText || productName}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 60vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm font-medium text-slate-500">
            No imagery available
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((img, idx) => {
            const thumb = mediaUrl(img.formats?.thumbnail?.url ?? img.url);
            if (!thumb) return null;
            return (
              <button
                key={img.url + idx}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`relative h-16 w-24 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 ${
                  idx === selectedIndex ? 'border-[#c8102e]' : 'border-slate-200'
                }`}
              >
                <Image
                  src={thumb}
                  alt={img.alternativeText || `${productName} view ${idx + 1}`}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      {(imageCredit || current?.caption) && (
        <p className="text-xs text-slate-500">
          Image attribution: {imageCredit || current?.caption}
        </p>
      )}
    </div>
  );
}
