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
    image: "/images/categories/audifonos.jpg",
    alt: "Audífonos inalámbricos negro mate en estudio",
  },
  {
    id: "relojes",
    name: "Smartwatches",
    query: "smartwatches",
    image: "/images/categories/relojes.jpg",
    alt: "Smartwatch minimalista negro mate en estudio",
  },
  {
    id: "cargadores",
    name: "Cargadores",
    query: "cargadores",
    image: "/images/categories/cargadores.jpg",
    alt: "Cargador portátil powerbank negro mate en estudio",
  },
  {
    id: "perifericos",
    name: "Periféricos",
    query: "periféricos",
    image: "/images/categories/perifericos.jpg",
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
        <div className="max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-16 xl:px-24">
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
                  <div className="absolute inset-0 flex items-center justify-center p-5 sm:p-6 pb-14">
                    <img
                      src={getAssetUrl(item.image)}
                      alt={item.alt}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-[1.06] select-none pointer-events-none"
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
      className="store-motion w-full bg-white py-14 sm:py-20 select-none"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-16 xl:px-24">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7c8087] mb-1.5">
              Categorías pensadas para ti
            </p>
            <h2 className="text-2xl sm:text-[34px] font-extrabold tracking-[-0.03em] text-[#14161a]">
              Explora por categoría
            </h2>
          </div>
          <Link
            href="#catalogo"
            className="text-xs font-bold text-[#14161a] hover:opacity-65 transition-opacity"
          >
            Ver todo el catálogo →
          </Link>
        </div>

        {/* Asymmetric 12-Column Editorial Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Featured Card: Audífonos & Audio (Rich sculpted slate-silver gradient) */}
          <button
            type="button"
            data-available="true"
            onClick={() => handleSelect("audífonos")}
            className="store-category store-bento-card group relative lg:col-span-5 rounded-3xl border border-black/8 p-6 sm:p-7 flex flex-col justify-between text-left overflow-hidden min-h-[390px] sm:min-h-[430px] cursor-pointer"
            style={{
              backgroundImage:
                "radial-gradient(circle at 30% 24%, rgba(255,255,255,0.62) 0%, rgba(255,255,255,0) 58%), linear-gradient(135deg, #eceef3 0%, #e2e5ec 52%, #d5dae3 100%)",
            }}
          >
            <div className="flex items-center justify-between gap-2 relative z-10 w-full">
              <span className="text-xs font-bold uppercase tracking-wider text-[#52565e]">
                Audio Personal
              </span>
              <span
                aria-hidden="true"
                className="w-9 h-9 rounded-full bg-white/85 border border-black/10 group-hover:bg-[#15161a] group-hover:text-white flex items-center justify-center text-[#14161a] transition-colors"
              >
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>

            <div className="my-6 flex items-center justify-center w-full">
              <img
                src={getAssetUrl("/images/categories/audifonos-cutout.webp")}
                alt="Audífonos inalámbricos negro mate en estudio"
                loading="lazy"
                decoding="async"
                className="w-56 h-56 sm:w-68 sm:h-68 object-contain transition-transform duration-500 ease-out group-hover:scale-[1.07] [filter:drop-shadow(0_16px_22px_rgba(15,23,42,0.18))] select-none pointer-events-none"
              />
            </div>

            <div className="relative z-10">
              <h3 className="text-2xl sm:text-[26px] font-extrabold tracking-[-0.03em] text-[#14161a]">
                Audífonos & Audio
              </h3>
              <p className="text-xs sm:text-[13px] text-[#52565e] mt-1.5 leading-relaxed">
                In-ear, Over-ear y cancelación activa seleccionados para sonido limpio.
              </p>
            </div>
          </button>

          {/* Right 7 Columns: Smartwatches (Dark), Cargadores (Warm Stone), Periféricos (Wide Graphite) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Smartwatches — Matte Obsidian Card with Transparent Cutout */}
            <button
              type="button"
              data-available="true"
              onClick={() => handleSelect("smartwatches")}
              className="store-category store-bento-card group relative rounded-3xl bg-gradient-to-br from-[#1f2128] via-[#15171c] to-[#0d0e12] text-white p-6 flex flex-col justify-between text-left overflow-hidden min-h-[245px] cursor-pointer"
            >
              <div className="flex items-center justify-between relative z-10 w-full">
                <span className="text-xs font-semibold uppercase tracking-wider text-white/50">
                  Wearables
                </span>
                <span
                  aria-hidden="true"
                  className="w-8 h-8 rounded-full bg-white/10 group-hover:bg-white group-hover:text-[#15161a] flex items-center justify-center text-white transition-colors"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>

              <img
                src={getAssetUrl("/images/categories/relojes-cutout.webp")}
                alt="Smartwatch minimalista negro mate"
                loading="lazy"
                decoding="async"
                className="absolute right-3 bottom-2 w-36 h-36 sm:w-40 sm:h-40 object-contain transition-transform duration-500 ease-out group-hover:scale-110 group-hover:-rotate-3 [filter:drop-shadow(0_18px_26px_rgba(0,0,0,0.65))] select-none pointer-events-none"
              />

              <div className="relative z-10 max-w-[58%]">
                <h3 className="text-xl font-extrabold tracking-tight">Smartwatches</h3>
                <p className="text-xs text-white/60 mt-1 leading-relaxed">
                  Salud, deporte y llamadas desde tu muñeca.
                </p>
              </div>
            </button>

            {/* Cargadores — Warm Stone Gradient */}
            <button
              type="button"
              data-available="true"
              onClick={() => handleSelect("cargadores")}
              className="store-category store-bento-card group relative rounded-3xl bg-gradient-to-br from-[#f4f3f0] to-[#eae8e2] border border-black/7 p-6 flex flex-col justify-between text-left overflow-hidden min-h-[245px] cursor-pointer"
            >
              <div className="flex items-center justify-between relative z-10 w-full">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6e7278]">
                  Energía
                </span>
                <span
                  aria-hidden="true"
                  className="w-8 h-8 rounded-full bg-white border border-black/10 group-hover:bg-[#15161a] group-hover:text-white flex items-center justify-center text-[#14161a] transition-colors"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>

              <img
                src={getAssetUrl("/images/categories/cargadores-cutout.webp")}
                alt="Cargador portátil powerbank negro mate"
                loading="lazy"
                decoding="async"
                className="absolute right-2 bottom-1 w-32 h-32 sm:w-36 sm:h-36 object-contain transition-transform duration-500 ease-out group-hover:scale-110 [filter:drop-shadow(0_14px_18px_rgba(15,23,42,0.16))] select-none pointer-events-none"
              />

              <div className="relative z-10 max-w-[60%]">
                <h3 className="text-xl font-extrabold tracking-tight text-[#14161a]">
                  Cargadores
                </h3>
                <p className="text-xs text-[#60646c] mt-1 leading-relaxed">
                  Powerbanks y adaptadores USB-C certificados.
                </p>
              </div>
            </button>

            {/* Periféricos & Desk — Wide Cool Light Graphite Card */}
            <button
              type="button"
              data-available="true"
              onClick={() => handleSelect("periféricos")}
              className="store-category store-bento-card sm:col-span-2 group relative rounded-3xl bg-gradient-to-r from-[#f6f6f7] via-[#f0f1f3] to-[#e6e8ec] border border-black/7 p-6 flex items-center justify-between gap-4 text-left overflow-hidden min-h-[195px] cursor-pointer"
            >
              <div className="relative z-10 max-w-xs">
                <span className="text-xs font-bold uppercase tracking-wider text-[#6e7278]">
                  Setup & Escritorio
                </span>
                <h3 className="text-2xl font-extrabold tracking-tight text-[#14161a] mt-2">
                  Periféricos & Desk
                </h3>
                <p className="text-xs text-[#5a606c] mt-1 leading-relaxed">
                  Teclados compactos, mouse ergonómicos y accesorios para tu escritorio.
                </p>
              </div>

              <img
                src={getAssetUrl("/images/categories/perifericos-cutout.webp")}
                alt="Teclado compacto y mouse inalámbrico negro mate"
                loading="lazy"
                decoding="async"
                className="w-40 sm:w-60 h-32 sm:h-36 object-contain transition-transform duration-500 ease-out group-hover:scale-105 group-hover:-translate-x-1 [filter:drop-shadow(0_14px_20px_rgba(15,23,42,0.16))] select-none pointer-events-none shrink-0"
              />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
