"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { STORE_SETTINGS } from "@/data/products";
import { getAssetUrl } from "@/utils/paths";

interface AnnouncementSlide {
  id: string;
  num: string;
  tab: string;
  line1: string;
  line2: string;
  ctaLabel: string;
  href: string;
  external?: boolean;
  photoPosition: string;
}

const AUTO_ADVANCE_MS = 7000;

export default function EcosystemSpotlight() {
  const { whatsappNumber } = useCart();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const cleanPhone = (whatsappNumber || STORE_SETTINGS.whatsappNumber).replace(/\D/g, "");
  const waHref = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    "Hola, PulsoTech. Quiero consultar sobre sus productos y envíos."
  )}`;

  const slides: AnnouncementSlide[] = [
    {
      id: "musica",
      num: "01",
      tab: "Tu música",
      line1: "Audio a tu",
      line2: "manera.",
      ctaLabel: "Explorar colección",
      href: "#catalogo",
      photoPosition: "right center",
    },
    {
      id: "estilo",
      num: "02",
      tab: "Tu estilo",
      line1: "Escucha lo",
      line2: "que te mueve.",
      ctaLabel: "Ver novedades",
      href: "/catalogo/?categoria=aud%C3%ADfonos#seccion-categoria",
      photoPosition: "76% center",
    },
    {
      id: "pedido",
      num: "03",
      tab: "Tu pedido",
      line1: "Llegamos a",
      line2: "todo el Perú.",
      ctaLabel: "Escribir por WhatsApp",
      href: waHref,
      external: true,
      photoPosition: "56% center",
    },
  ];

  const go = useCallback(
    (nextIndex: number) => {
      setActiveIndex((nextIndex + slides.length) % slides.length);
    },
    [slides.length]
  );

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setActiveIndex((prev) => (prev + 1) % slides.length);
      }
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, slides.length, activeIndex]);

  const current = slides[activeIndex];
  const photoUrl = getAssetUrl("/images/banners/anuncio-audio-editorial.webp");

  return (
    <section
      id="anuncios"
      aria-roledescription="carrusel"
      aria-label="Anuncios PulsoTech"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={(event) => {
        const touch = event.touches[0];
        if (touch) {
          touchStartRef.current = { x: touch.clientX, y: touch.clientY };
        }
      }}
      onTouchEnd={(event) => {
        const start = touchStartRef.current;
        const end = event.changedTouches[0];
        touchStartRef.current = null;
        if (!start || !end) return;
        const dx = end.clientX - start.x;
        const dy = end.clientY - start.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
          go(activeIndex + (dx < 0 ? 1 : -1));
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") go(activeIndex - 1);
        if (event.key === "ArrowRight") go(activeIndex + 1);
      }}
      className="store-motion store-announcement-section relative w-full min-h-[640px] sm:min-h-[680px] lg:min-h-[760px] overflow-hidden flex flex-col justify-between select-none"
    >
      {/* Full-bleed feathered editorial photograph (right 70% on desktop, top 54% on mobile) */}
      <div
        role="img"
        aria-label="Audífonos, auriculares y parlante sobre una mesa de mármol"
        className="store-announcement-photo"
        style={{
          backgroundImage: `url("${photoUrl}")`,
          backgroundPosition: current.photoPosition,
        }}
      />

      {/* Warm espresso gradient scrim + subtle film grain */}
      <div aria-hidden="true" className="store-announcement-shade" />
      <div aria-hidden="true" className="store-announcement-grain" />

      {/* Main editorial slide stage */}
      <div className="relative z-10 flex-1 w-full max-w-[1600px] mx-auto px-6 sm:px-12 lg:px-16 xl:px-24 flex flex-col justify-end md:justify-center pt-[310px] sm:pt-[340px] md:pt-20 pb-8 md:pb-12">
        <article
          key={current.id}
          aria-live="polite"
          aria-label={current.tab}
          className="store-announcement-slide flex flex-col items-center text-center md:items-start md:text-left max-w-[660px]"
        >
          <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#e2d6c6]/80 mb-5">
            {current.num} &middot; {current.tab}
          </p>

          <h2 className="store-announcement-title text-[clamp(48px,12.5vw,68px)] md:text-[clamp(60px,5.8vw,100px)] text-[#f6efe5]">
            <span className="block">{current.line1}</span>
            <span className="block">{current.line2}</span>
          </h2>

          <div className="mt-8 sm:mt-10">
            {current.external ? (
              <a
                href={current.href}
                target="_blank"
                rel="noopener noreferrer"
                className="store-announcement-btn inline-flex items-center justify-center rounded-full px-8 py-4 text-[14px] font-bold tracking-[0.01em]"
              >
                {current.ctaLabel}
              </a>
            ) : (
              <Link
                href={current.href}
                className="store-announcement-btn inline-flex items-center justify-center rounded-full px-8 py-4 text-[14px] font-bold tracking-[0.01em]"
              >
                {current.ctaLabel}
              </Link>
            )}
          </div>
        </article>
      </div>

      {/* Bottom editorial announcement switcher + prev/next controls */}
      <div className="relative z-10 w-full max-w-[1600px] mx-auto px-6 sm:px-12 lg:px-16 xl:px-24 pb-8 sm:pb-11 pt-2">
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 sm:gap-9 border-t border-[#f6efe5]/15 pt-5">
          <div
            role="tablist"
            aria-label="Seleccionar anuncio"
            className="flex items-center gap-6 sm:gap-9"
          >
            {slides.map((slide, index) => {
              const isSelected = index === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => go(index)}
                  className={`group relative pb-3 text-left transition-colors cursor-pointer focus:outline-none ${
                    isSelected
                      ? "text-[#f6efe5]"
                      : "text-[#e2d6c6]/50 hover:text-[#f6efe5]/85"
                  }`}
                >
                  <span className="inline-flex items-baseline gap-2 text-xs sm:text-[13px] font-medium tracking-[0.02em]">
                    <span className="text-[11px] opacity-65 tabular-nums">
                      {slide.num}
                    </span>
                    <span>{slide.tab}</span>
                  </span>

                  {/* Hairline track */}
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#f6efe5]/15 overflow-hidden"
                  >
                    {isSelected && (
                      <span
                        key={`bar-${activeIndex}`}
                        data-paused={isPaused ? "true" : "false"}
                        className="store-announcement-bar-fill block h-full w-full bg-[#f6efe5]"
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-2 pl-4 border-l border-[#f6efe5]/15">
            <button
              type="button"
              onClick={() => go(activeIndex - 1)}
              aria-label="Anuncio anterior"
              className="w-9 h-9 rounded-full border border-[#f6efe5]/25 bg-[#16120e]/40 backdrop-blur-sm grid place-items-center text-[#f6efe5]/85 hover:text-[#f6efe5] hover:bg-[#f6efe5]/15 transition-colors cursor-pointer"
            >
              <ChevronLeft aria-hidden="true" className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => go(activeIndex + 1)}
              aria-label="Siguiente anuncio"
              className="w-9 h-9 rounded-full border border-[#f6efe5]/25 bg-[#16120e]/40 backdrop-blur-sm grid place-items-center text-[#f6efe5]/85 hover:text-[#f6efe5] hover:bg-[#f6efe5]/15 transition-colors cursor-pointer"
            >
              <ChevronRight aria-hidden="true" className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
