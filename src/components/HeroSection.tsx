"use client";

import React from "react";
import Link from "next/link";
import { getAssetUrl } from "@/utils/paths";
import { useProducts } from "@/context/ProductsContext";
import { useCart } from "@/context/CartContext";
import { STORE_SETTINGS } from "@/data/products";
import { productHref } from "@/lib/catalog-links";
import { isStorefrontProduct } from "@/lib/commerce";

const SIDE_RAIL_ITEMS = [
  { id: "inicio", label: "Inicio", href: "#inicio", active: true },
  { id: "categorias", label: "Categorías", href: "#categorias", active: false },
  { id: "catalogo", label: "Catálogo", href: "#catalogo", active: false },
  { id: "garantia", label: "Garantía", href: "/garantia-y-entregas/", active: false },
];

function formatDisplayPhone(raw: string): string {
  const digits = (raw || "").replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("51")) {
    return `+ ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
  }
  if (digits.length === 9) {
    return `+ 51 ${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }
  return digits ? `+ ${digits}` : "+ 51 902 377 567";
}

export default function HeroSection() {
  const { products } = useProducts();
  const { whatsappNumber } = useCart();

  const featured = products.find(
    (product) =>
      product.specs.storeHero === "yes" &&
      isStorefrontProduct(product) &&
      product.inStock &&
      product.stockCount > 0
  );

  const rawPhone = whatsappNumber || STORE_SETTINGS.whatsappNumber;
  const cleanPhone = rawPhone.replace(/\D/g, "");
  const formattedPhone = formatDisplayPhone(rawPhone);
  const waHref = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    "Hola, PulsoTech. Me gustaría consultar por los productos disponibles."
  )}`;

  const heroImage = featured
    ? getAssetUrl(featured.colors[0]?.image || featured.images?.[0] || "/images/banners/hero-headphones-studio.jpg")
    : getAssetUrl("/images/banners/hero-headphones-studio.jpg");

  const heroImageAlt = featured
    ? featured.name
    : "Audífonos inalámbricos over-ear negro mate de estudio — PulsoTech";

  return (
    <div
      className="store-motion relative w-full min-h-[100svh] sm:h-[100dvh] sm:min-h-[600px] overflow-hidden bg-[#f5f5f5] text-[#262626] flex flex-col justify-between select-none"
      style={{
        backgroundImage:
          "radial-gradient(circle at 66% 48%, #ffffff 0%, #f6f6f6 52%, #efefef 100%)",
      }}
    >
      {/* Top breathing space matching the fixed transparent Navbar height */}
      <div aria-hidden="true" className="h-16 sm:h-20 shrink-0" />

      {/* Center Editorial 2-Column Studio Composition */}
      <div className="relative z-10 flex-1 max-w-[1440px] mx-auto w-full px-5 sm:px-10 lg:px-14 md:pr-20 lg:pr-24 flex items-center">
        <div className="w-full grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] items-center gap-6 sm:gap-8 lg:gap-12 py-4 sm:py-6">
          {/* Left Column: Bold Minimalist Headline, Soft Grey Copy & Matte Charcoal CTA */}
          <div className="store-hero-copy order-2 md:order-1 max-w-[460px] flex flex-col items-start text-left">
            {featured ? (
              <>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a8a8e] mb-3">
                  {featured.brand}
                </p>
                <h1 className="text-[clamp(2.1rem,4.3vw,3.35rem)] font-bold tracking-[-0.03em] leading-[1.1] text-[#262626] text-balance">
                  {featured.name}
                </h1>
                <p className="mt-4 sm:mt-5 text-[13px] sm:text-[13.5px] leading-[1.75] text-[#8a8a8e] max-w-[380px]">
                  {featured.subtitle ||
                    "Pedidos directos por WhatsApp y entregas coordinadas en Chimbote."}
                </p>
                <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    href={productHref(featured)}
                    className="inline-flex items-center justify-center min-w-[164px] min-h-[46px] px-8 py-3.5 rounded-[5px] bg-[#2c2c2e] hover:bg-[#18181a] text-white text-[11.5px] font-semibold uppercase tracking-[0.16em] shadow-xs hover:shadow-md active:scale-[0.98] transition-all duration-200"
                  >
                    Ver más
                  </Link>
                  <Link
                    href="#catalogo"
                    className="inline-flex items-center min-h-[46px] px-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#6e6e73] hover:text-[#262626] transition-colors"
                  >
                    Catálogo
                  </Link>
                </div>
              </>
            ) : (
              <>
                <h1 className="text-[clamp(2.15rem,4.3vw,3.45rem)] font-bold tracking-[-0.03em] leading-[1.1] text-[#262626]">
                  Sonido y tecnología
                  <span className="block">para tu día a día</span>
                </h1>

                <p className="mt-4 sm:mt-5 text-[13px] sm:text-[13.5px] leading-[1.75] text-[#8a8a8e] max-w-[380px]">
                  Audio de alta fidelidad y accesorios esenciales
                  <span className="block">
                    diseñados con precisión minimalista.
                  </span>
                </p>

                <div className="mt-7 sm:mt-8">
                  <Link
                    href="#catalogo"
                    className="inline-flex items-center justify-center min-w-[164px] min-h-[46px] px-8 py-3.5 rounded-[5px] bg-[#2c2c2e] hover:bg-[#18181a] text-white text-[11.5px] font-semibold uppercase tracking-[0.16em] shadow-xs hover:shadow-md active:scale-[0.98] transition-all duration-200"
                  >
                    Ver más
                  </Link>
                </div>
              </>
            )}
          </div>

          {/* Right Column: Seamless Matte-Black Studio Headphones on Matching Light Surface */}
          <div className="order-1 md:order-2 relative flex items-center justify-center">
            <div className="relative w-[72vw] max-w-[270px] sm:max-w-[340px] md:w-full md:max-w-[440px] lg:max-w-[500px] xl:max-w-[540px] aspect-square flex items-center justify-center">
              <img
                src={heroImage}
                alt={heroImageAlt}
                fetchPriority="high"
                decoding="async"
                className={`w-full h-full object-contain mix-blend-multiply select-none pointer-events-none [mask-image:radial-gradient(closest-side,black_80%,transparent_100%)] ${
                  featured ? "" : "rotate-[5deg] scale-[1.03]"
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right-Edge Vertical Navigation Rail (Desktop & Tablet) */}
      <nav
        aria-label="Secciones de portada"
        className="hidden md:flex flex-col items-end justify-center gap-7 absolute right-0 top-1/2 -translate-y-1/2 z-20 py-4"
      >
        {SIDE_RAIL_ITEMS.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            aria-current={item.active ? "location" : undefined}
            className={`group relative flex items-center justify-center pr-4 lg:pr-5 py-2 text-[11.5px] tracking-[0.04em] transition-colors ${
              item.active
                ? "font-bold text-[#262626]"
                : "font-medium text-[#8c8c8c] hover:text-[#262626]"
            }`}
          >
            <span className="[writing-mode:vertical-rl] rotate-180 leading-none">
              {item.label}
            </span>
            <span
              aria-hidden="true"
              className={`absolute right-0 inset-y-1 w-[3.5px] transition-colors ${
                item.active
                  ? "bg-[#262626]"
                  : "bg-transparent group-hover:bg-neutral-300"
              }`}
            />
          </Link>
        ))}
      </nav>

      {/* Bottom-Left Studio Contact & Nationwide Shipping Strip */}
      <div className="relative z-10 max-w-[1440px] mx-auto w-full px-5 sm:px-10 lg:px-14 pb-6 sm:pb-9 pt-2 shrink-0">
        <div className="border-l-[2.5px] border-[#262626] pl-4 flex flex-col items-start gap-0.5">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Contactar por WhatsApp al ${formattedPhone}`}
            className="text-[13px] sm:text-[13.5px] font-bold tracking-[0.02em] text-[#262626] hover:opacity-70 transition-opacity tabular-nums"
          >
            {formattedPhone}
          </a>
          <span className="text-[11.5px] sm:text-xs text-[#8a8a8e] tracking-[0.01em]">
            Envíos a todo el Perú · Entregas rápidas en Chimbote
          </span>
        </div>
      </div>
    </div>
  );
}
