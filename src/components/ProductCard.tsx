"use client";

import { productHref } from "@/lib/catalog-links";
import { stockForColor } from "@/lib/variant-stock";
import { parsePlaybackHours } from "@/lib/audio-filters";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Product } from "@/types";
import { STORE_SETTINGS } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { getAssetUrl } from "@/utils/paths";
import { ShoppingBag, Heart, Check, MessageSquare } from "lucide-react";
import { colorIndexByName, productGallery } from "@/lib/product-media";
import CompareProductButton from "./CompareProductButton";

function extractCardSpecChips(product: Product): string[] {
  const chips: string[] = [];
  const pushUnique = (value: string) => {
    const clean = value.trim();
    if (!clean || chips.length >= 3) return;
    if (!chips.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      chips.push(clean);
    }
  };

  const hours = parsePlaybackHours(product.specs?.playbackHours);
  if (hours !== undefined) {
    pushUnique(`${hours}h batería`);
  } else if (product.specs?.battery) {
    const m = product.specs.battery.match(/(\d+\s*h(?:oras?)?)/i);
    if (m) pushUnique(`${m[1].replace(/horas?/i, "h").replace(/\s+/g, "")} batería`);
  }

  if (product.specs?.ancEnabled === "yes") {
    pushUnique("ANC Activa");
  }

  if (product.specs?.connectivity) {
    const bt = product.specs.connectivity.match(/bluetooth\s*[\d.]+/i);
    if (bt) pushUnique(bt[0].replace(/bluetooth/i, "BT"));
  }

  if (product.specs?.driver && chips.length < 3) {
    const drv = product.specs.driver.match(/\d+\s*mm/i);
    if (drv) pushUnique(`Driver ${drv[0].replace(/\s+/g, "")}`);
  }

  if (chips.length < 3 && Array.isArray(product.customSpecs)) {
    for (const spec of product.customSpecs) {
      if (chips.length >= 3) break;
      const label = (spec.label || "").toLowerCase();
      const val = (spec.value || "").trim();
      if (!val || /^no$/i.test(val) || val.length > 22) continue;
      if (label.includes("bluetooth") || label.includes("versión")) {
        pushUnique(/^[\d.]+$/.test(val) ? `BT ${val}` : val);
      } else if (label.includes("estuche") || label.includes("autonomía")) {
        const hm = val.match(/(\d+(?:\.\d+)?)\s*h/i);
        if (hm) pushUnique(`${hm[1]}h batería`);
      } else if (label.includes("driver")) {
        const dm = val.match(/\d+\s*mm/i);
        if (dm) pushUnique(`Driver ${dm[0].replace(/\s+/g, "")}`);
      }
    }
  }

  return chips;
}

export default function ProductCard({ product }: { product: Product }) {
  const { addItem, toggleFavorite, isFavorite, whatsappNumber } = useCart();
  const [selectedColorName, setSelectedColorName] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);
  const isFav = isFavorite(product.id);

  const colors = product.colors || [];
  const selectedColorIndex = colorIndexByName(colors, selectedColorName);
  const fallbackImg = getAssetUrl("/placeholder-earbuds.svg");
  const currentColor =
    (selectedColorIndex !== null ? colors[selectedColorIndex] : undefined) ||
    colors[0] || {
      name: "Original",
      hex: "#18181b",
      image: product.images?.[0] || fallbackImg,
    };

  const gallery = productGallery(product, selectedColorIndex, fallbackImg);
  const primaryImage = getAssetUrl(gallery[0]);
  const secondaryImage = gallery[1] ? getAssetUrl(gallery[1]) : null;

  const isOutOfStock = stockForColor(product, selectedColorName) <= 0;
  const specChips = useMemo(() => extractCardSpecChips(product), [product]);

  const hasDiscount =
    Boolean(product.originalPrice) && (product.originalPrice ?? 0) > product.price;
  const discountPct = hasDiscount
    ? Math.round(
        (((product.originalPrice as number) - product.price) /
          (product.originalPrice as number)) *
          100
      )
    : 0;
  const savingsAmount = hasDiscount
    ? (product.originalPrice as number) - product.price
    : 0;

  const cleanWa = (whatsappNumber || STORE_SETTINGS.whatsappNumber || "").replace(/\D/g, "");
  const restockHref = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Hola PulsoTech, veo que ${product.name} está sin stock. ¿Cuándo volverá a estar disponible?`
  )}`;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    if (colors.length && selectedColorIndex === null) return;
    addItem(product, currentColor, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(product.id);
  };

  return (
    <article className="store-motion store-product-card group relative rounded-2xl bg-white border border-black/8 hover:border-black/20 transition-[transform,box-shadow,border-color] duration-300 flex flex-col justify-between overflow-hidden h-full">
      {/* Top Card Content */}
      <div className="p-4 sm:p-5 pb-0 flex-1 flex flex-col">
        {/* Top Header: Clean Monochrome/Editorial Badges & Favorite */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            {isOutOfStock ? (
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6e7278]">
                Sin stock
              </span>
            ) : (
              <>
                {product.isNew && (
                  <span className="px-2 py-0.5 rounded bg-[#18191d] text-white text-[10.5px] font-bold uppercase tracking-wide">
                    Nuevo
                  </span>
                )}
                {hasDiscount && discountPct > 0 && (
                  <span className="px-2 py-0.5 rounded bg-[#b91c1c] text-white text-[10.5px] font-bold tabular-nums">
                    -{discountPct}%
                  </span>
                )}
                {!product.isNew && !(hasDiscount && discountPct > 0) && (
                  <span className="text-[11px] font-bold text-[#8e9299] uppercase tracking-wider">
                    {product.brand}
                  </span>
                )}
              </>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-label={isFav ? "Quitar de favoritos" : "Añadir a favoritos"}
            aria-pressed={isFav}
            className="min-h-10 min-w-10 sm:min-h-8 sm:min-w-8 inline-flex items-center justify-center rounded-full text-neutral-400 hover:text-[#14161a] hover:bg-black/5 transition-all duration-200 active:scale-115 cursor-pointer"
            title={isFav ? "Quitar de favoritos" : "Añadir a favoritos"}
          >
            <Heart
              className={`w-4 h-4 transition-all duration-200 ${
                isFav ? "text-[#b91c1c] fill-[#b91c1c] scale-110" : ""
              }`}
            />
          </button>
        </div>

        {/* Radial Studio Image Stage with Hover Crossfade & Multi-Image Dots */}
        <Link
          href={productHref(product)}
          aria-label={`Ver ${product.name}`}
          className="store-pro-stage relative w-full aspect-[4/3] rounded-xl flex items-center justify-center p-3 overflow-hidden border border-black/5 group/image"
        >
          <div className="relative w-full h-full flex items-center justify-center">
            <img
              src={primaryImage}
              alt={product.name}
              className={`store-product-image-primary absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-auto h-auto max-w-[88%] max-h-[88%] object-contain mix-blend-multiply transition-all duration-500 ease-out ${
                isOutOfStock ? "opacity-75" : ""
              } ${
                secondaryImage
                  ? "opacity-100 group-hover/image:opacity-0 group-hover/image:scale-105"
                  : "group-hover/image:scale-105"
              }`}
            />

            {secondaryImage && (
              <img
                src={secondaryImage}
                alt={`${product.name} detalle`}
                className="store-product-image-secondary absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-auto h-auto max-w-[88%] max-h-[88%] object-contain mix-blend-multiply transition-all duration-500 ease-out opacity-0 scale-95 group-hover/image:opacity-100 group-hover/image:scale-105 pointer-events-none"
              />
            )}
          </div>

          {gallery.length > 1 && (
            <div
              aria-hidden="true"
              className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5"
            >
              <span className="w-4 h-1 rounded-full bg-[#18191d] transition-all group-hover/image:w-1.5 group-hover/image:bg-black/25" />
              <span className="w-1.5 h-1 rounded-full bg-black/25 transition-all group-hover/image:w-4 group-hover/image:bg-[#18191d]" />
            </div>
          )}
        </Link>

        {/* Signature Thin Editorial Accent Rule */}
        <div
          aria-hidden="true"
          className={`h-[2px] w-10 rounded-full mt-4 mb-2.5 transition-all duration-300 group-hover:w-16 ${
            isOutOfStock ? "bg-neutral-300" : "bg-[#18191d]"
          }`}
        />

        {/* Color Swatches with Active Ring & Out-of-Stock Strike */}
        {colors.length > 0 && (
          <div className="min-h-10 sm:min-h-0 sm:h-7 flex items-center gap-1.5 pb-1 shrink-0">
            <div className="flex items-center gap-1">
              {colors.map((color, idx) => {
                const isSelected = selectedColorIndex === idx;
                const colorEmpty = stockForColor(product, color.name) <= 0;
                return (
                  <button
                    key={color.name + idx}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedColorName(color.name);
                    }}
                    aria-label={`Color ${color.name}`}
                    aria-pressed={isSelected}
                    title={colorEmpty ? `${color.name} (sin stock)` : color.name}
                    className="w-8 h-10 sm:w-6 sm:h-6 flex items-center justify-center cursor-pointer shrink-0 transition-transform duration-150 hover:scale-110 active:scale-90"
                  >
                    <span
                      className={`rounded-full border border-neutral-300 transition-all duration-150 block ${
                        isSelected
                          ? "w-4 h-4 ring-2 ring-offset-2 ring-[#18191d] opacity-100"
                          : "w-3.5 h-3.5 opacity-80 hover:opacity-100"
                      } ${colorEmpty ? "store-swatch-oos" : ""} ${
                        color.hex?.toLowerCase() === "#ffffff" ? "bg-white" : ""
                      }`}
                      style={{ backgroundColor: color.hex }}
                    />
                  </button>
                );
              })}
              <span className="text-[11px] font-semibold text-[#6e7278] ml-1 truncate max-w-[96px]">
                {selectedColorIndex === null ? "Elige color" : currentColor.name}
              </span>
            </div>
          </div>
        )}

        {/* Brand, Title & Scannable Tech Spec Chips */}
        <Link href={productHref(product)} className="block pt-1 pb-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#8e9299]">
            {product.brand}
          </p>
          <h3 className="text-[17px] font-extrabold text-[#14161a] leading-snug line-clamp-2 sm:line-clamp-1 mt-0.5">
            {product.name}
          </h3>
          {specChips.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {specChips.map((chip) => (
                <span
                  key={chip}
                  className="px-2.5 py-1 rounded-md bg-[#f3f4f6] text-[#374151] text-[11px] font-medium"
                >
                  {chip}
                </span>
              ))}
            </div>
          ) : (
            product.subtitle && (
              <p className="text-xs text-[#6e7278] line-clamp-2 leading-relaxed mt-1.5">
                {product.subtitle}
              </p>
            )
          )}
        </Link>
      </div>

      {/* Card Bottom: Clear Price Hierarchy & Action Button */}
      <div className="p-4 sm:p-5 pt-4 border-t border-black/6 mt-auto bg-[#fafafb] flex flex-col gap-3">
        <div>
          {hasDiscount && (
            <span className="block text-xs text-[#9ca3af] line-through tabular-nums">
              Normal: {STORE_SETTINGS.currencySymbol.trim()}{" "}
              {(product.originalPrice as number).toFixed(2)}
            </span>
          )}
          <div className="flex items-baseline gap-2.5">
            <span
              className={`text-2xl font-black tracking-tight whitespace-nowrap tabular-nums ${
                isOutOfStock ? "text-[#6e7278]" : "text-[#14161a]"
              }`}
            >
              {STORE_SETTINGS.currencySymbol.trim()} {product.price.toFixed(2)}
            </span>
            {hasDiscount && savingsAmount > 0 && (
              <span className="text-xs font-semibold text-[#55585f] tabular-nums">
                Ahorras {STORE_SETTINGS.currencySymbol.trim()} {savingsAmount.toFixed(2)}
              </span>
            )}
          </div>
        </div>

        {isOutOfStock ? (
          <a
            href={restockHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-11 py-2.5 px-4 rounded-xl border border-[#18191d] bg-white hover:bg-[#18191d] hover:text-white text-[#18191d] font-bold text-xs uppercase tracking-[0.1em] flex items-center justify-center gap-2 transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5 shrink-0" />
            <span>Consultar disponibilidad</span>
          </a>
        ) : colors.length > 0 && selectedColorIndex === null ? (
          <Link
            href={productHref(product)}
            className="store-btn-sheen w-full min-h-11 py-2.5 px-4 rounded-xl bg-[#18191d] hover:bg-black text-white font-bold text-xs uppercase tracking-[0.12em] flex items-center justify-center gap-2 transition-colors"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>Elegir color</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={handleAddToCart}
            className={`store-btn-sheen w-full min-h-11 py-2.5 px-4 rounded-xl font-bold text-xs uppercase tracking-[0.12em] flex items-center justify-center gap-2 shadow-xs active:scale-[0.98] transition-all duration-200 cursor-pointer ${
              justAdded
                ? "bg-[#15803d] text-white"
                : "bg-[#18191d] hover:bg-black text-white"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="store-feedback w-4 h-4 shrink-0" />
                <span>¡Añadido a la bolsa!</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span>Añadir a la bolsa</span>
              </>
            )}
          </button>
        )}

        <CompareProductButton product={product} />
      </div>
    </article>
  );
}
