"use client";
import PageHeader from "@/components/PageHeader";
import Image from "next/image";
import { useEffect, useState } from "react";
import { subscribeGalleryImages, GalleryImage } from "@/lib/firestore";
import { Download } from "lucide-react";
import { isOptimizableHost } from "@/lib/imageHosts";

export default function GalleryPage() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Live: a photo uploaded in /admin/gallery appears here without a reload.
    return subscribeGalleryImages((data) => {
      setImages(data);
      setLoading(false);
    });
  }, []);

  const handleDownload = async (imageUrl: string, id: string) => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `temple-gallery-${id}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed:", error);
      window.open(imageUrl, '_blank');
    }
  };


  return (
    <div className="bg-cream pt-28 md:pt-32 pb-16 md:pb-24 min-h-screen">
      {/* Header */}
      <PageHeader kn="ಚಿತ್ರಗಳು" title="Gallery">
        Alankaras, festivals and daily worship at the temple.
      </PageHeader>

      {/* Grid Layout */}
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        {loading ? (
          <div className="columns-2 lg:columns-3 gap-3 md:gap-6 space-y-3 md:space-y-6">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="bg-white/50 animate-pulse rounded-2xl md:rounded-2xl aspect-[3/4] border border-saffron-100/50" />
            ))}
          </div>
        ) : images.length === 0 ? (
          <div className="text-center py-24 text-gray-400 bg-white rounded-2xl md:rounded-2xl border border-saffron-100">
            <img src="/ganapathi-logo-sm.jpg" alt="Ganesh" className="mx-auto mb-4 opacity-20 w-12 h-12" />
            <p className="font-serif text-lg md:text-xl">The gallery is being curated...</p>
          </div>
        ) : (
          <div className="columns-2 lg:columns-3 gap-3 md:gap-6 space-y-3 md:space-y-6">
            {images.map((img) => (
              <div 
                key={img.id} 
                className="group relative overflow-hidden rounded-2xl md:rounded-2xl border-2 md:border-4 border-white shadow-lg bg-white break-inside-avoid"
              >
                <div className="relative aspect-auto">
                  <Image
                    src={img.imageUrl}
                    alt="Temple Gallery Image"
                    // Intrinsic size is unknown for uploads; h-auto keeps each
                    // photo's real shape once it loads. Hosts outside the
                    // next.config allow-list are served as-is rather than
                    // throwing, so an odd URL can never break the gallery.
                    width={800}
                    height={1000}
                    sizes="(min-width: 1024px) 33vw, 50vw"
                    unoptimized={!isOptimizableHost(img.imageUrl)}
                    className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-1000"
                  />
                  
                  {/* Download Button Overlay */}
                  <div className="absolute top-2 right-2 md:top-4 md:right-4 z-10 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300">
                    <button
                      onClick={() => handleDownload(img.imageUrl, img.id!)}
                      aria-label="Download image"
                      className="bg-white/90 backdrop-blur-sm p-2.5 md:p-3 rounded-full text-gray-900 shadow-xl hover:bg-saffron-600 hover:text-white transition-all transform active:scale-90"
                      title="Download Image"
                    >
                      <Download size={18} />
                    </button>
                  </div>

                  {/* Soft Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-6">
                    <span className="text-white text-[13px] md:text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                      <img src="/ganapathi-logo-sm.jpg" alt="Ganesh" className="w-4 h-4 invert brightness-0" /> 
                      Divine Moment
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
