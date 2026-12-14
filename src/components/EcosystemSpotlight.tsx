"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAssetUrl } from "@/utils/paths";

const ECOSYSTEM_WORLDS = [
  {
    id: "wearables",
    label: "Wearables",
    bgWord: "WATCH",
    image: "/images/categories/relojes-studio.webp",
    alt: "Smartwatch minimalista PulsoTech",
    ctaLabel: "Ver Smartwatches",
    href: "/catalogo/?categoria=smartwatches#seccion-categoria",
  },
  {
    id: "audio",
    label: "Audio",
    bgWord: "AUDIO",
    image: "/images/categories/audifonos-studio.webp",
    alt: "Audífonos inalámbricos PulsoTech",
    ctaLabel: "Ver Audífonos",
    href: "/catalogo/?categoria=aud%C3%ADfonos#seccion-categoria",
  },
  {
    id: "energia",
    label: "Energía",
    bgWord: "POWER",
    image: "/images/categories/cargadores-studio.webp",
    alt: "Cargador portátil powerbank PulsoTech",
    ctaLabel: "Ver Cargadores",
    href: "/catalogo/?categoria=cargadores#seccion-categoria",
  },
  {
    id: "setup",
    label: "Setup",
    bgWord: "SETUP",
    image: "/images/categories/perifericos-studio.webp",
    alt: "Teclado compacto y mouse inalámbrico PulsoTech",
    ctaLabel: "Ver Periféricos",
    href: "/catalogo/?categoria=perif%C3%A9ricos#seccion-categoria",
  },
] as const;

export default function EcosystemSpotlight() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = ECOSYSTEM_WORLDS[activeIndex];

  return (
    <section
      id="ecosistema"
      aria-label="Ecosistema PulsoTech"
      className="store-motion store-dark-spotlight relative overflow-hidden text-white py-16 sm:py-22 border-t border-white/10 select-none"
    >
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-16 xl:px-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/40 mb-2.5">
              Ecosistema PulsoTech
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-[-0.035em] leading-[1.06]">
              Todo lo que usas,
              <span className="block text-white/45">elegido con criterio.</span>
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Categorías del ecosistema"
            className="flex flex-wrap items-center gap-6 sm:gap-8 border-b border-white/15 self-start md:self-end"
          >
            {ECOSYSTEM_WORLDS.map((world, index) => {
              const isSelected = index === activeIndex;
              return (
                <button
                  key={world.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveIndex(index)}
                  className={`relative pb-3.5 text-xs sm:text-[13px] tracking-wide transition-colors cursor-pointer focus:outline-none focus-visible:text-white ${
                    isSelected
                      ? "font-bold text-white"
                      : "font-medium text-white/45 hover:text-white/85"
                  }`}
                >
                  <span>{world.label}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 bottom-0 h-[2px] bg-white transition-opacity duration-200 ${
                      isSelected ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Ultra-clean Dark Studio Stage (No wordy paragraph stack) */}
        <div className="relative py-6 sm:py-8 flex flex-col items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center -translate-y-6 pointer-events-none select-none overflow-hidden"
          >
            <span
              key={current.bgWord}
              className="text-[22vw] sm:text-[190px] lg:text-[260px] font-black tracking-[-0.06em] text-white/[0.055] leading-none whitespace-nowrap transition-opacity duration-300"
            >
              {current.bgWord}
            </span>
          </div>

          <div className="relative z-10 w-[260px] sm:w-[360px] lg:w-[420px] h-[260px] sm:h-[340px] lg:h-[370px] flex items-center justify-center">
            <img
              key={current.id}
              src={getAssetUrl(current.image)}
              alt={current.alt}
              loading="lazy"
              decoding="async"
              className="store-dark-float max-w-full max-h-full object-contain select-none pointer-events-none"
            />
          </div>

          <div className="relative z-20 mt-4">
            <Link
              href={current.href}
              className="group inline-flex items-center gap-2 text-xs sm:text-[13px] font-bold uppercase tracking-[0.16em] text-white/85 hover:text-white transition-colors py-2 px-4"
            >
              <span>{current.ctaLabel}</span>
              <ArrowRight
                aria-hidden="true"
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
