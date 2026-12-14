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
    image: "/images/categories/relojes-cutout.webp",
    alt: "Smartwatch minimalista PulsoTech",
    kicker: "01 · Wearables",
    title: "Control diario desde tu muñeca",
    description:
      "Notificaciones, salud y autonomía real en formatos ligeros para trabajo y deporte.",
    href: "/catalogo/?categoria=smartwatches#seccion-categoria",
  },
  {
    id: "audio",
    label: "Audio",
    bgWord: "AUDIO",
    image: "/images/categories/audifonos-cutout.webp",
    alt: "Audífonos inalámbricos PulsoTech",
    kicker: "02 · Audio Personal",
    title: "Sonido limpio en cualquier entorno",
    description:
      "Modelos inalámbricos con batería extendida, Bluetooth actual y baja latencia.",
    href: "/catalogo/?categoria=aud%C3%ADfonos#seccion-categoria",
  },
  {
    id: "energia",
    label: "Energía",
    bgWord: "POWER",
    image: "/images/categories/cargadores-cutout.webp",
    alt: "Cargador portátil powerbank PulsoTech",
    kicker: "03 · Energía Portátil",
    title: "Carga rápida donde la necesites",
    description:
      "Powerbanks compactos y cargadores USB-C diseñados para proteger tus dispositivos.",
    href: "/catalogo/?categoria=cargadores#seccion-categoria",
  },
  {
    id: "setup",
    label: "Setup",
    bgWord: "SETUP",
    image: "/images/categories/perifericos-cutout.webp",
    alt: "Teclado compacto y mouse inalámbrico PulsoTech",
    kicker: "04 · Periféricos & Desk",
    title: "Precisión para estudiar y trabajar",
    description:
      "Teclados minimalistas, mouse ergonómicos y accesorios que ordenan tu escritorio.",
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
      className="store-motion store-dark-spotlight relative overflow-hidden text-white py-16 sm:py-24 border-t border-white/10 select-none"
    >
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-16 xl:px-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-14">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/40 mb-2.5">
              Ecosistema PulsoTech
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-[-0.035em] leading-[1.06]">
              Todo lo que usas,
              <span className="block text-white/45">elegido con criterio.</span>
            </h2>
          </div>

          {/* Clean architectural underline tabs (zero scrollbar, zero focus box) */}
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

        {/* Seamless full-bleed dark stage (no inner boxes or borders) */}
        <div className="relative py-6 sm:py-10 flex flex-col items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center -translate-y-12 pointer-events-none select-none overflow-hidden"
          >
            <span
              key={current.bgWord}
              className="text-[22vw] sm:text-[185px] lg:text-[250px] font-black tracking-[-0.06em] text-white/[0.055] leading-none whitespace-nowrap transition-opacity duration-300"
            >
              {current.bgWord}
            </span>
          </div>

          <div className="relative z-10 w-[230px] sm:w-[320px] lg:w-[360px] h-[230px] sm:h-[310px] flex items-center justify-center">
            <img
              key={current.id}
              src={getAssetUrl(current.image)}
              alt={current.alt}
              loading="lazy"
              decoding="async"
              className="store-dark-float max-w-full max-h-full object-contain select-none pointer-events-none [filter:drop-shadow(0_28px_44px_rgba(0,0,0,0.85))_drop-shadow(0_0_26px_rgba(255,255,255,0.08))]"
            />
          </div>

          {/* Borderless editorial caption + minimal CTA */}
          <div className="relative z-20 mt-8 sm:mt-10 text-center max-w-xl mx-auto">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/40 mb-2">
              {current.kicker}
            </p>
            <h3 className="text-xl sm:text-2xl font-extrabold tracking-[-0.025em] text-white">
              {current.title}
            </h3>
            <p className="text-xs sm:text-sm text-white/55 mt-2 leading-relaxed">
              {current.description}
            </p>
            <div className="mt-6">
              <Link
                href={current.href}
                className="store-btn-sheen group inline-flex items-center justify-center gap-2 px-7 h-11 rounded-full bg-white hover:bg-neutral-200 text-[#0d0e11] text-xs font-bold uppercase tracking-[0.14em] transition-colors"
              >
                <span>Explorar</span>
                <ArrowRight
                  aria-hidden="true"
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
