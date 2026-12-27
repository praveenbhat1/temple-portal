"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { subscribeGalleryImages, type GalleryImage } from "@/lib/firestore";
import { isOptimizableHost } from "@/lib/imageHosts";

/** The newest temple photographs, at full height, on a strip that scrolls sideways. */
export default function HomeGallery() {
  const [images, setImages] = useState<GalleryImage[] | null>(null);
  useEffect(() => subscribeGalleryImages((all) => setImages(all.slice(0, 8))), []);

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Recent temple photographs"
      className="flex gap-3 md:gap-4 overflow-x-auto overscroll-x-contain px-5 md:px-10 pb-4"
    >
      {images === null
        ? Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="skeleton shrink-0 h-[320px] md:h-[460px] w-[240px] md:w-[345px]" />
          ))
        : images.map((img, i) => (
            <Image
              key={img.id}
              src={img.imageUrl}
              alt={`Temple photograph ${i + 1}`}
              // Uploads carry no dimensions. The height is fixed and the width
              // follows each photo's real shape once it loads.
              width={690}
              height={920}
              sizes="(min-width: 768px) 614px, 427px"
              unoptimized={!isOptimizableHost(img.imageUrl)}
              className="shrink-0 h-[320px] md:h-[460px] w-auto max-w-[86vw] object-cover rounded-lg"
            />
          ))}
    </div>
  );
}
