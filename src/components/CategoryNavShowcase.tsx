"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { normalizeCategory } from "@/lib/categories";
import { getAssetUrl } from "@/utils/paths";

const CATEGORY_ITEMS = [
  {
    id: "audifonos",
    name: "Audífonos",
    query: "audífonos",
    image: "/images/categories/audifonos.jpg",
    alt: "Audífonos inalámbricos negro mate en estudio",
    imagePadding: "p-5 sm:p-7 pb-14 sm:pb-16",
  },
  {
    id: "relojes",
    name: "Relojes",
    query: "smartwatches",
    image: "/images/categories/relojes.jpg",
    alt: "Smartwatch minimalista negro mate en estudio",
    imagePadding: "p-5 sm:p-7 pb-14 sm:pb-16",
  },
  {
    id: "cargadores",
    name: "Cargadores",
    query: "cargadores",
    image: "/images/categories/cargadores.jpg",
    alt: "Cargador portátil powerbank negro mate en estudio",
    imagePadding: "p-5 sm:p-7 pb-14 sm:pb-16",
  },
  {
    id: "perifericos",
    name: "Periféricos",
    query: "periféricos",
    image: "/images/categories/perifericos.jpg",
    alt: "Teclado compacto y mouse inalámbrico negro mate en estudio",
    imagePadding: "p-3 sm:p-4 pb-14 sm:pb-16",
  },
];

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

  const handleCategoryClick = (item: (typeof CATEGORY_ITEMS)[0]) => {
    if (onSelectCategory) {
      onSelectCategory(item.query);
    } else {
      router.push(`/catalogo/?categoria=${encodeURIComponent(item.query)}#seccion-categoria`);
    }
  };

  return (
    <section
      id="categorias"
      aria-label="Explora nuestra selección"
      className={`store-motion w-full bg-white select-none ${
        compact ? "py-8 sm:py-10" : "py-14 sm:py-20"
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14">
        {!compact && (
          <h2 className="text-2xl sm:text-[28px] font-bold tracking-[-0.025em] text-[#262626] mb-7 sm:mb-9">
            Explora nuestra selección
          </h2>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {CATEGORY_ITEMS.map((item) => {
            const isSelected = Boolean(
              activeCategory &&
                activeCategory !== "todos" &&
                (normalizeCategory(activeCategory) === normalizeCategory(item.query) ||
                  normalizeCategory(activeCategory).includes(normalizeCategory(item.query)) ||
                  normalizeCategory(item.query).includes(normalizeCategory(activeCategory)))
            );

            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isSelected}
                data-available="true"
                onClick={() => handleCategoryClick(item)}
                className={`store-category group relative w-full min-w-0 overflow-hidden text-left transition-colors duration-300 cursor-pointer active:scale-[0.99] ${
                  compact ? "aspect-[4/5]" : "aspect-[3/4]"
                } ${
                  isSelected
                    ? "bg-[#eaeaec]"
                    : "bg-[#f3f3f4] hover:bg-[#ececee]"
                }`}
              >
                {/* Fotografía real de estudio fundida sin bordes sobre el bloque gris claro */}
                <div
                  className={`absolute inset-0 flex items-center justify-center ${item.imagePadding}`}
                >
                  <img
                    src={getAssetUrl(item.image)}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-[1.05] select-none pointer-events-none"
                  />
                </div>

                {/* Etiqueta sobria de una sola línea en la esquina inferior izquierda */}
                <span className="absolute left-4 bottom-4 sm:left-6 sm:bottom-5 text-sm sm:text-[15px] font-semibold tracking-[-0.01em] text-[#262626]">
                  {item.name}
                </span>

                {/* Indicador inferior discreto cuando la categoría está activa en /catalogo */}
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#262626]"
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
