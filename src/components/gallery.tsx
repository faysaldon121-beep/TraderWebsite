'use client';

import Image from 'next/image';
import { useState } from 'react';

export default function Gallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  if (images.length === 0) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-2xl border border-slate-200 bg-white text-6xl shadow-sm" aria-hidden>
        📦
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <div className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <Image
          src={images[active]}
          alt={`${name} — image ${active + 1}`}
          width={600}
          height={600}
          priority
          sizes="(max-width: 768px) 100vw, 560px"
          className="h-full w-full object-contain"
        />
      </div>
      {images.length > 1 && (
        <div className="flex flex-wrap gap-2.5" role="tablist" aria-label={`${name} images`}>
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              role="tab"
              aria-selected={i === active}
              className={`h-[76px] w-[76px] overflow-hidden rounded-xl border-2 bg-white p-1 transition ${
                i === active ? 'border-blue-600 ring-2 ring-blue-100' : 'border-slate-200 hover:border-blue-300'
              }`}
              onClick={() => setActive(i)}
            >
              <Image src={src} alt="" width={72} height={72} sizes="72px" className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
