"use client";

import Image from "next/image";
import { useState } from "react";

type GalleryImage = { id: string; url: string };

export function ListingGallery({ images, title }: { images: GalleryImage[]; title: string }) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];

  return (
    <div className="grid gap-3 sm:grid-cols-[88px_1fr] sm:gap-4">
      <div className="relative aspect-[4/5] overflow-hidden bg-[#efede8] sm:col-start-2 sm:row-start-1">
        {current && <Image src={current.url} alt={`${title}, фото ${active + 1}`} fill sizes="(max-width: 1024px) 100vw, 55vw" loading="eager" className="object-cover" />}
        <span className="absolute bottom-3 right-3 bg-white/90 px-2.5 py-1 text-xs text-black/65">{active + 1} / {images.length}</span>
      </div>
      <div className="flex gap-2 overflow-x-auto sm:col-start-1 sm:row-start-1 sm:flex-col sm:overflow-visible">
        {images.map((image, index) => (
          <button key={image.id} type="button" onClick={() => setActive(index)} aria-label={`Показать фото ${index + 1}`} aria-pressed={active === index} className={`relative aspect-[4/5] w-20 shrink-0 overflow-hidden border-2 bg-[#efede8] transition sm:w-full ${active === index ? "border-black" : "border-transparent opacity-60 hover:opacity-100"}`}>
            <Image src={image.url} alt="" fill sizes="88px" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
