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
import { ShoppingBag, Heart, Check } from "lucide-react";
import { colorIndexByName, productGallery } from "@/lib/product-media";
import CompareProductButton from "./CompareProductButton";

interface SpecPair {
  label: string;
  value: string;
}

function extractCardSpecPairs(product: Product): SpecPair[] {
  const pairs: SpecPair[] = [];
  const usedLabels = new Set<string>();

  const pushSpec = (label: string, value?: string) => {
    const cleanVal = (value || "").trim();
    const cleanLabel = label.trim();
    if (!cleanLabel || !cleanVal || /^no$/i.test(cleanVal) || pairs.length >= 4) return;
    const key = cleanLabel.toLowerCase();
    if (usedLabels.has(key)) return;
    usedLabels.add(key);
    pairs.push({
      label: cleanLabel,
      value: cleanVal.length > 22 ? `${cleanVal.slice(0, 20)}…` : cleanVal,
    });
  };

  // 1. Connectivity / Bluetooth
  if (product.specs?.connectivity) {
    const raw = product.specs.connectivity.trim();
    const bt = raw.match(/bluetooth\s*[\d.]+/i);
    if (bt) {
      pushSpec("Conexión", bt[0].replace(/bluetooth/i, "Bluetooth"));
    } else if (/^[\d.]+$/.test(raw)) {
      pushSpec("Conexión", `Bluetooth ${raw}`);
    } else {
      pushSpec("Conexión", raw);
    }
  }

  // 2. Battery / Autonomy (pick highest hour reading)
  let maxHours = parsePlaybackHours(product.specs?.playbackHours) ?? 0;
  const trackHours = (text?: string) => {
    if (!text) return;
    const m = text.match(/(\d+(?:\.\d+)?)\s*h/i);
    if (m) {
      const val = parseFloat(m[1]);
      if (Number.isFinite(val) && val > maxHours) maxHours = val;
    }
  };
  trackHours(product.specs?.battery);
  if (Array.isArray(product.customSpecs)) {
    for (const s of product.customSpecs) {
      if (/(estuche|autonom|bater)/i.test(s.label || "")) trackHours(s.value);
    }
  }
  if (maxHours > 0) {
    pushSpec("Autonomía", `Hasta ${maxHours} h`);
  }

  // 3. Driver or ANC
  if (product.specs?.driver) {
    const dm = product.specs.driver.match(/\d+\s*mm/i);
    pushSpec("Driver", dm ? dm[0] : product.specs.driver);
  }
  if (product.specs?.ancEnabled === "yes") {
    pushSpec("Cancelación", "ANC Activa");
  }

  // 4. Charging / customSpecs fallback
  if (Array.isArray(product.customSpecs)) {
    for (const spec of product.customSpecs) {
      if (pairs.length >= 4) break;
      const rawLabel = (spec.label || "").trim();
      const rawVal = (spec.value || "").trim();
      if (!rawLabel || !rawVal || /^no$/i.test(rawVal) || rawVal.length > 26) continue;
      if (/bluetooth|versi[oó]n/i.test(rawLabel)) {
        pushSpec("Conexión", /^[\d.]+$/.test(rawVal) ? `Bluetooth ${rawVal}` : rawVal);
      } else if (/puerto|conector/i.test(rawLabel) || /usb[-\s]?c|tipo\s*c|lightning/i.test(rawVal)) {
        const port = rawVal.match(/usb[-\s]?c|tipo\s*c|lightning/i);
        pushSpec("Puerto", port ? port[0].toUpperCase().replace("TIPO C", "USB-C") : rawVal);
      } else if (/carga/i.test(rawLabel)) {
        pushSpec("Carga", /r[aá]pida|minuto/i.test(rawLabel + " " + rawVal) ? "Carga rápida" : rawVal);
      } else if (/driver|altavoz/i.test(rawLabel)) {
        const dm = rawVal.match(/\d+\s*mm/i);
        pushSpec("Driver", dm ? dm[0] : rawVal);
      } else if (/resistencia|ip/i.test(rawLabel)) {
        pushSpec("Protección", rawVal);
      } else if (/pantalla/i.test(rawLabel)) {
        pushSpec("Pantalla", rawVal);
      }
    }
  }

  if (pairs.length < 4 && product.specs?.waterResistance) {
    pushSpec("Protección", product.specs.waterResistance);
  }
  if (pairs.length < 4 && product.brand) {
    pushSpec("Marca", product.brand);
  }

  return pairs;
}

export default function ProductCard({ product }: { product: Product }) {
  const { addItem, toggleFavorite, isFavorite } = useCart();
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
  const specPairs = useMemo(() => extractCardSpecPairs(product), [product]);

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
    <article className="store-motion store-product-card group relative rounded-[14px] bg-white border border-[#e7eaef] hover:border-[#cfd5df] transition-[transform,box-shadow,border-color] duration-300 flex flex-col justify-between overflow-hidden h-full">
      <div className="p-3 sm:p-5 pb-3 sm:pb-4 flex-1 flex flex-col">
        {/* Top Meta Row: Category & Status + Favorite */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#8a909c] truncate">
              {product.brand || product.category}
            </span>
            <span className="text-[11px] font-semibold text-[#2c3e55] shrink-0">
              {isOutOfStock ? "Sin stock" : product.isNew ? "Nuevo" : "Disponible"}
            </span>
          </div>

          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-label={isFav ? "Quitar de favoritos" : "Añadir a favoritos"}
            aria-pressed={isFav}
            className="min-h-9 min-w-9 sm:min-h-8 sm:min-w-8 inline-flex items-center justify-center rounded-full text-[#8a909c] hover:text-[#14161a] hover:bg-[#f5f6f8] transition-all duration-200 cursor-pointer"
            title={isFav ? "Quitar de favoritos" : "Añadir a favoritos"}
          >
            <Heart
              className={`w-4 h-4 transition-all duration-200 ${
                isFav ? "text-[#14161a] fill-[#14161a] scale-110" : ""
              }`}
            />
          </button>
        </div>

        {/* Clean White Studio Image Stage */}
        <Link
          href={productHref(product)}
          aria-label={`Ver ${product.name}`}
          className="relative w-full h-[120px] sm:h-[172px] flex items-center justify-center p-1.5 sm:p-2 mb-3 sm:mb-4 overflow-hidden group/image"
        >
          <img
            src={primaryImage}
            alt={product.name}
            className={`store-product-image-primary max-w-[84%] max-h-full object-contain mix-blend-multiply transition-all duration-500 ease-out ${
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
              className="store-product-image-secondary absolute inset-0 m-auto max-w-[84%] max-h-[88%] object-contain mix-blend-multiply transition-all duration-500 ease-out opacity-0 scale-95 group-hover/image:opacity-100 group-hover/image:scale-105 pointer-events-none"
            />
          )}
        </Link>

        {/* Color Swatches */}
        {colors.length > 0 && (
          <div className="min-h-8 flex items-center gap-1.5 mb-2.5 shrink-0">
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
                    className="w-7 h-7 sm:w-6 sm:h-6 flex items-center justify-center cursor-pointer shrink-0 transition-transform duration-150 hover:scale-110"
                  >
                    <span
                      className={`rounded-full border border-neutral-300 transition-all duration-150 block ${
                        isSelected
                          ? "w-4 h-4 ring-2 ring-offset-2 ring-[#14161a] opacity-100"
                          : "w-3.5 h-3.5 opacity-80 hover:opacity-100"
                      } ${colorEmpty ? "store-swatch-oos" : ""} ${
                        color.hex?.toLowerCase() === "#ffffff" ? "bg-white" : ""
                      }`}
                      style={{ backgroundColor: color.hex }}
                    />
                  </button>
                );
              })}
              <span className="text-[11px] font-medium text-[#5b616d] ml-1 truncate max-w-[100px]">
                {selectedColorIndex === null ? "Elige color" : currentColor.name}
              </span>
            </div>
          </div>
        )}

        {/* Left-Aligned Title */}
        <Link href={productHref(product)} className="block mb-2.5 sm:mb-3.5">
          <h3 className="text-[13px] sm:text-[15.5px] font-bold text-[#14161a] leading-snug line-clamp-2 min-h-[2.6em]">
            {product.name}
          </h3>
        </Link>

        {/* Original PulsoTech Clean Hairline 2x2 Spec Sheet */}
        {specPairs.length > 0 && (
          <div className="border-y border-[#e7eaef] py-2 sm:py-2.5 grid grid-cols-2 gap-x-2 sm:gap-x-3.5 gap-y-2 sm:gap-y-2.5 mt-auto">
            {specPairs.map((spec) => (
              <div key={spec.label} className="min-w-0">
                <span className="block text-[8.5px] sm:text-[9.5px] font-semibold uppercase tracking-[0.06em] sm:tracking-[0.08em] text-[#8a909c] truncate">
                  {spec.label}
                </span>
                <strong className="block mt-0.5 text-[10.5px] sm:text-[12px] font-bold text-[#14161a] truncate">
                  {spec.value}
                </strong>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Price + SKU + Action */}
      <div className="px-3 sm:px-5 pb-3.5 sm:pb-5 pt-1 flex flex-col gap-2.5 sm:gap-3">
        <div className="flex items-baseline justify-between gap-1.5">
          <span
            className={`text-[15px] sm:text-[19px] font-extrabold tracking-tight whitespace-nowrap tabular-nums ${
              isOutOfStock ? "text-[#5b616d]" : "text-[#14161a]"
            }`}
          >
            {STORE_SETTINGS.currencySymbol.trim()} {product.price.toFixed(2)}
          </span>
          <span className="hidden sm:inline text-[10.5px] font-semibold tracking-[0.04em] text-[#8a909c] uppercase tabular-nums">
            PT-{product.id}
          </span>
        </div>

        {isOutOfStock ? (
          <button
            type="button"
            disabled
            className="w-full min-h-10 py-2.5 px-4 rounded-xl bg-[#f5f6f8] border border-[#e7eaef] text-[#8a909c] font-bold text-[11.5px] uppercase tracking-[0.12em] flex items-center justify-center cursor-not-allowed"
          >
            <span>Agotado</span>
          </button>
        ) : colors.length > 0 && selectedColorIndex === null ? (
          <Link
            href={productHref(product)}
            className="store-btn-sheen w-full min-h-10 py-2.5 px-4 rounded-xl bg-[#14161a] hover:bg-black text-white font-bold text-[11.5px] uppercase tracking-[0.12em] flex items-center justify-center gap-2 transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
            <span>Elegir color</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={handleAddToCart}
            className={`store-btn-sheen w-full min-h-10 py-2.5 px-4 rounded-xl font-bold text-[11.5px] uppercase tracking-[0.12em] flex items-center justify-center gap-2 active:scale-[0.98] transition-all duration-200 cursor-pointer ${
              justAdded
                ? "bg-[#15803d] text-white"
                : "bg-[#14161a] hover:bg-black text-white"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="store-feedback w-3.5 h-3.5 shrink-0" />
                <span>Añadido a la bolsa</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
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
