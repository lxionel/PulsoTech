"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { normalizeCategory } from "@/lib/categories";
import { getAssetUrl } from "@/utils/paths";

const COMPACT_CATEGORIES = [
  {
    id: "audifonos",
    name: "Audífonos",
    query: "audífonos",
    image: "/images/categories/audifonos-cutout.webp",
    alt: "Audífonos inalámbricos negro mate en estudio",
  },
  {
    id: "relojes",
    name: "Smartwatches",
    query: "smartwatches",
    image: "/images/categories/relojes-cutout.webp",
    alt: "Smartwatch minimalista negro mate en estudio",
  },
  {
    id: "cargadores",
    name: "Cargadores",
    query: "cargadores",
    image: "/images/categories/cargadores-cutout.webp",
    alt: "Cargador portátil powerbank negro mate en estudio",
  },
  {
    id: "perifericos",
    name: "Periféricos",
    query: "periféricos",
    image: "/images/categories/perifericos-cutout.webp",
    alt: "Teclado compacto y mouse inalámbrico negro mate en estudio",
  },
] as const;

interface CategoryNavShowcaseProps {
  activeCategory?: string;
  onSelectCategory?: (category: string) => void;
  compact?: boolean;
}

export default function CategoryNavShowcase({
  activeCategory,
  onSelectCategory,
  compact = false,
}: CategoryNavShowcaseProps = {}) {
  const router = useRouter();

  const handleSelect = (query: string) => {
    if (onSelectCategory) {
      onSelectCategory(query);
    } else {
      router.push(`/catalogo/?categoria=${encodeURIComponent(query)}#seccion-categoria`);
    }
  };

  const isCategorySelected = (query: string) =>
    Boolean(
      activeCategory &&
        activeCategory !== "todos" &&
        (normalizeCategory(activeCategory) === normalizeCategory(query) ||
          normalizeCategory(activeCategory).includes(normalizeCategory(query)) ||
          normalizeCategory(query).includes(normalizeCategory(activeCategory)))
    );

  if (compact) {
    return (
      <section
        id="categorias"
        aria-label="Explora por categoría"
        className="store-motion w-full bg-white py-8 sm:py-10 select-none"
      >
        <div className="max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-16 xl:px-20 lg:pr-24">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {COMPACT_CATEGORIES.map((item) => {
              const selected = isCategorySelected(item.query);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  data-available="true"
                  onClick={() => handleSelect(item.query)}
                  className={`store-category store-bento-card group relative w-full min-w-0 rounded-2xl overflow-hidden text-left cursor-pointer border transition-colors ${
                    selected
                      ? "bg-[#e7e9ee] border-[#18191d]/40"
                      : "bg-[#f3f4f6] hover:bg-[#eaecf0] border-black/7"
                  } aspect-[4/5]`}
                >
                  <div className="absolute inset-0 flex items-center justify-center p-6 sm:p-8 pb-14">
                    <img
                      src={getAssetUrl(item.image)}
                      alt={item.alt}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.06] [filter:drop-shadow(0_12px_16px_rgba(15,23,42,0.16))] select-none pointer-events-none"
                    />
                  </div>
                  <span className="absolute left-4 bottom-4 sm:left-5 sm:bottom-4 text-sm font-bold tracking-[-0.015em] text-[#14161a]">
                    {item.name}
                  </span>
                  {selected && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[3px] bg-[#18191d]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="categorias"
      aria-label="Explora por categoría"
      className="store-motion w-full bg-white py-5 sm:py-10 md:py-16 lg:py-20 select-none"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 lg:pr-24">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-3.5 sm:mb-7 md:mb-10">
          <h2 className="text-[17px] sm:text-2xl md:text-[34px] font-extrabold tracking-[-0.03em] text-[#14161a]">
            Explora por categoría
          </h2>
          <Link
            href="#catalogo"
            className="text-[11px] sm:text-xs font-bold text-[#14161a] hover:opacity-65 transition-opacity"
          >
            Ver todo →
          </Link>
        </div>

        {/* Mobile: Compact 2x2 Grid | Desktop (lg+): Asymmetric 12-Col Bento */}
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-2.5 sm:gap-4 lg:gap-5">
          {/* Card 1: Audífonos */}
          <button
            type="button"
            data-available="true"
            onClick={() => handleSelect("audífonos")}
            className="store-category store-bento-card group relative lg:col-span-5 rounded-2xl lg:rounded-3xl border border-black/8 p-3 sm:p-5 lg:p-7 flex flex-col justify-between text-left overflow-hidden min-h-[126px] sm:min-h-[185px] lg:min-h-[450px] cursor-pointer"
            style={{
              backgroundImage:
                "radial-gradient(circle at 30% 24%, rgba(255,255,255,0.62) 0%, rgba(255,255,255,0) 58%), linear-gradient(135deg, #eceef3 0%, #e2e5ec 52%, #d5dae3 100%)",
            }}
          >
            <div className="flex justify-end relative z-10 w-full">
              <span
                aria-hidden="true"
                className="w-6 h-6 lg:w-9 lg:h-9 rounded-full bg-white/85 border border-black/10 group-hover:bg-[#15161a] group-hover:text-white flex items-center justify-center text-[#14161a] transition-colors"
              >
                <ArrowUpRight className="w-3 h-3 lg:w-4 lg:h-4" />
              </span>
            </div>

            <div className="my-1 lg:my-4 flex items-center justify-center w-full flex-1">
              <img
                src={getAssetUrl("/images/categories/audifonos-cutout.webp")}
                alt="Audífonos inalámbricos negro mate"
                loading="lazy"
                decoding="async"
                className="w-20 h-16 sm:w-32 sm:h-24 lg:w-72 lg:h-64 object-contain transition-transform duration-500 ease-out group-hover:scale-[1.07] [filter:drop-shadow(0_12px_16px_rgba(15,23,42,0.20))] select-none pointer-events-none"
              />
            </div>

            <h3 className="relative z-10 text-[12.5px] sm:text-base lg:text-[26px] font-extrabold tracking-[-0.025em] text-[#14161a]">
              Audífonos
            </h3>
          </button>

          {/* Right 7 Columns on lg+, unwrapped into parent 2x2 grid on mobile/tablet via contents */}
          <div className="contents lg:grid lg:col-span-7 lg:grid-cols-2 lg:gap-5">
            {/* Smartwatches */}
            <button
              type="button"
              data-available="true"
              onClick={() => handleSelect("smartwatches")}
              className="store-category store-bento-card group relative rounded-2xl lg:rounded-3xl bg-gradient-to-br from-[#1f2128] via-[#15171c] to-[#0d0e12] text-white p-3 sm:p-5 lg:p-6 flex flex-col justify-between text-left overflow-hidden min-h-[126px] sm:min-h-[185px] lg:min-h-[240px] cursor-pointer"
            >
              <div className="flex justify-end relative z-10 w-full">
                <span
                  aria-hidden="true"
                  className="w-6 h-6 lg:w-8 lg:h-8 rounded-full bg-white/10 group-hover:bg-white group-hover:text-[#15161a] flex items-center justify-center text-white transition-colors"
                >
                  <ArrowUpRight className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                </span>
              </div>

              <div className="flex items-center justify-center my-1 lg:my-2 flex-1">
                <img
                  src={getAssetUrl("/images/categories/relojes-cutout.webp")}
                  alt="Smartwatch minimalista negro mate"
                  loading="lazy"
                  decoding="async"
                  className="w-16 h-16 sm:w-24 sm:h-24 lg:w-36 lg:h-36 object-contain transition-transform duration-500 ease-out group-hover:scale-110 group-hover:-rotate-3 [filter:drop-shadow(0_12px_18px_rgba(0,0,0,0.6))] select-none pointer-events-none"
                />
              </div>

              <h3 className="relative z-10 text-[12.5px] sm:text-base lg:text-xl font-extrabold tracking-tight">
                Smartwatches
              </h3>
            </button>

            {/* Cargadores */}
            <button
              type="button"
              data-available="true"
              onClick={() => handleSelect("cargadores")}
              className="store-category store-bento-card group relative rounded-2xl lg:rounded-3xl bg-gradient-to-br from-[#f4f3f0] to-[#e9e6df] border border-black/7 p-3 sm:p-5 lg:p-6 flex flex-col justify-between text-left overflow-hidden min-h-[126px] sm:min-h-[185px] lg:min-h-[240px] cursor-pointer"
            >
              <div className="flex justify-end relative z-10 w-full">
                <span
                  aria-hidden="true"
                  className="w-6 h-6 lg:w-8 lg:h-8 rounded-full bg-white border border-black/10 group-hover:bg-[#15161a] group-hover:text-white flex items-center justify-center text-[#14161a] transition-colors"
                >
                  <ArrowUpRight className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                </span>
              </div>

              <div className="flex items-center justify-center my-1 lg:my-2 flex-1">
                <img
                  src={getAssetUrl("/images/categories/cargadores-cutout.webp")}
                  alt="Cargador portátil powerbank negro mate"
                  loading="lazy"
                  decoding="async"
                  className="w-20 h-16 sm:w-28 sm:h-22 lg:w-44 lg:h-32 object-contain transition-transform duration-500 ease-out group-hover:scale-108 [filter:drop-shadow(0_12px_16px_rgba(15,23,42,0.18))] select-none pointer-events-none"
                />
              </div>

              <h3 className="relative z-10 text-[12.5px] sm:text-base lg:text-xl font-extrabold tracking-tight text-[#14161a]">
                Cargadores
              </h3>
            </button>

            {/* Periféricos — Compact Tile on Mobile, Wide Bottom Card on lg+ */}
            <button
              type="button"
              data-available="true"
              onClick={() => handleSelect("periféricos")}
              className="store-category store-bento-card lg:col-span-2 group relative rounded-2xl lg:rounded-3xl bg-gradient-to-r from-[#f6f6f7] via-[#eff0f3] to-[#e4e6eb] border border-black/7 p-3 sm:p-5 lg:p-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-1 lg:gap-6 text-left overflow-hidden min-h-[126px] sm:min-h-[185px] lg:min-h-[190px] cursor-pointer"
            >
              <div className="relative z-10 flex flex-row lg:flex-col justify-end lg:justify-between lg:h-full gap-4 w-full lg:w-auto">
                <span
                  aria-hidden="true"
                  className="w-6 h-6 lg:w-8 lg:h-8 rounded-full bg-white border border-black/10 group-hover:bg-[#15161a] group-hover:text-white flex items-center justify-center text-[#14161a] transition-colors"
                >
                  <ArrowUpRight className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                </span>
                <h3 className="hidden lg:block text-2xl font-extrabold tracking-tight text-[#14161a]">
                  Periféricos
                </h3>
              </div>

              <div className="flex items-center justify-center my-0.5 lg:my-0 flex-1 lg:flex-none">
                <img
                  src={getAssetUrl("/images/categories/perifericos-cutout.webp")}
                  alt="Teclado compacto y mouse inalámbrico negro mate"
                  loading="lazy"
                  decoding="async"
                  className="w-24 h-16 sm:w-36 sm:h-24 lg:w-64 lg:h-36 object-contain transition-transform duration-500 ease-out group-hover:scale-105 lg:group-hover:-translate-x-1 [filter:drop-shadow(0_12px_16px_rgba(15,23,42,0.18))] select-none pointer-events-none shrink-0"
                />
              </div>

              <h3 className="lg:hidden relative z-10 text-[12.5px] sm:text-base font-extrabold tracking-tight text-[#14161a]">
                Periféricos
              </h3>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
