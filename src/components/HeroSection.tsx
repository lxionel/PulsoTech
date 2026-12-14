"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAssetUrl } from "@/utils/paths";
import { useProducts } from "@/context/ProductsContext";
import { useCart } from "@/context/CartContext";
import { STORE_SETTINGS } from "@/data/products";
import { productHref } from "@/lib/catalog-links";
import { isStorefrontProduct } from "@/lib/commerce";

const SIDE_RAIL_ITEMS = [
  { id: "inicio", label: "Inicio", href: "#inicio" },
  { id: "ecosistema", label: "Ecosistema", href: "#ecosistema" },
  { id: "categorias", label: "Categorías", href: "#categorias" },
  { id: "catalogo", label: "Catálogo", href: "#catalogo" },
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
  const [activeSection, setActiveSection] = useState("inicio");

  useEffect(() => {
    const ids = SIDE_RAIL_ITEMS.map((item) => item.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -45% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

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
    ? getAssetUrl(
        featured.colors[0]?.image ||
          featured.images?.[0] ||
          "/images/banners/hero-headphones-studio.webp"
      )
    : getAssetUrl("/images/banners/hero-headphones-studio.webp");

  const heroImageAlt = featured
    ? featured.name
    : "Tecnología de estudio minimalista — PulsoTech";

  return (
    <div
      className="store-motion relative w-full min-h-[100svh] sm:h-[100dvh] sm:min-h-[660px] lg:min-h-[700px] sm:max-h-[1040px] overflow-hidden bg-[#f4f5f7] text-[#222428] flex flex-col justify-between select-none"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 68% 72% at 24% 38%, rgba(255, 255, 255, 0.96) 0%, rgba(250, 251, 253, 0.48) 56%, rgba(235, 237, 241, 0) 100%), linear-gradient(122deg, #fbfbfc 0%, #f4f5f8 48%, #e8eaef 100%)",
      }}
    >
      {/* Top breathing space matching the fixed transparent Navbar height */}
      <div aria-hidden="true" className="h-[72px] sm:h-24 shrink-0" />

      {/* Center Editorial 2-Column Studio Composition (Larger commanding scale) */}
      <div className="relative flex-1 max-w-[1600px] mx-auto w-full px-6 sm:px-12 lg:px-16 xl:px-24 md:pr-20 lg:pr-28 xl:pr-32 flex items-center">
        <div className="w-full grid grid-cols-1 md:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] items-center gap-6 sm:gap-8 lg:gap-8 py-3 sm:py-5">
          {/* Left Column: Larger Bold Tech Headline, Crisp 2-Line Copy & Elevated CTA */}
          <div className="store-hero-copy order-2 md:order-1 max-w-[680px] flex flex-col items-start text-left">
            {featured ? (
              <>
                <p className="text-xs sm:text-[13px] font-bold uppercase tracking-[0.18em] text-[#7c8087] mb-3">
                  {featured.brand}
                </p>
                <h1 className="text-[clamp(2.5rem,4.55vw,4.55rem)] font-extrabold tracking-[-0.036em] leading-[1.05] text-[#222428] text-balance">
                  {featured.name}
                </h1>
                <p className="mt-5 sm:mt-6 text-[14.5px] sm:text-[16px] lg:text-[17px] leading-[1.78] font-normal text-[#7c8087] max-w-[480px]">
                  {featured.subtitle ||
                    "Tecnología seleccionada con diseño limpio y calidad real en un solo lugar."}
                </p>
                <div className="mt-9 sm:mt-11 flex flex-wrap items-center gap-5">
                  <Link
                    href={productHref(featured)}
                    className="store-btn-sheen group inline-flex items-center justify-center gap-3 min-w-[216px] sm:min-w-[240px] min-h-[54px] sm:min-h-[60px] px-10 py-4 rounded-[8px] bg-[#2a2c30] hover:bg-[#141518] text-white text-[12.5px] sm:text-[13px] font-bold uppercase tracking-[0.18em] shadow-[0_16px_32px_-10px_rgba(0,0,0,0.34)] hover:shadow-[0_20px_38px_-10px_rgba(0,0,0,0.42)] active:scale-[0.98] transition-all duration-200"
                  >
                    <span>Ver más</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </Link>
                  <Link
                    href="#catalogo"
                    className="inline-flex items-center min-h-[54px] px-3 text-xs sm:text-[13px] font-semibold uppercase tracking-[0.14em] text-[#6e7278] hover:text-[#222428] transition-colors"
                  >
                    Catálogo
                  </Link>
                </div>
              </>
            ) : (
              <>
                <h1 className="text-[clamp(2.5rem,4.55vw,4.55rem)] font-extrabold tracking-[-0.036em] leading-[1.05] text-[#222428]">
                  <span className="md:whitespace-nowrap">Tecnología esencial</span>
                  <span className="block">para tu día a día</span>
                </h1>

                <p className="mt-5 sm:mt-6 text-[14.5px] sm:text-[16px] lg:text-[17px] leading-[1.78] font-normal text-[#7c8087] max-w-[480px]">
                  Audio, wearables, energía y periféricos seleccionados.
                  <span className="sm:block">
                    Diseño limpio y calidad real en un solo lugar.
                  </span>
                </p>

                <div className="mt-9 sm:mt-11">
                  <Link
                    href="#catalogo"
                    className="store-btn-sheen group inline-flex items-center justify-center gap-3 min-w-[216px] sm:min-w-[240px] min-h-[54px] sm:min-h-[60px] px-10 py-4 rounded-[8px] bg-[#2a2c30] hover:bg-[#141518] text-white text-[12.5px] sm:text-[13px] font-bold uppercase tracking-[0.18em] shadow-[0_16px_32px_-10px_rgba(0,0,0,0.34)] hover:shadow-[0_20px_38px_-10px_rgba(0,0,0,0.42)] active:scale-[0.98] transition-all duration-200"
                  >
                    <span>Ver más</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              </>
            )}
          </div>

          {/* Right Column: Larger Sculptural Matte-Black Studio Hardware (Clean & Static) */}
          <div className="order-1 md:order-2 relative flex items-center justify-center md:justify-end">
            <div className="relative w-[88vw] max-w-[360px] sm:max-w-[480px] md:w-full md:max-w-[540px] lg:max-w-[630px] xl:max-w-[700px] 2xl:max-w-[760px] aspect-square flex items-center justify-center">
              <img
                src={heroImage}
                alt={heroImageAlt}
                fetchPriority="high"
                decoding="async"
                className={`w-full h-full object-contain select-none pointer-events-none ${
                  featured
                    ? "mix-blend-multiply"
                    : "rotate-[3deg] [filter:drop-shadow(10px_14px_14px_rgba(18,22,28,0.20))_drop-shadow(34px_28px_36px_rgba(18,22,28,0.24))]"
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right-Edge Vertical Navigation Rail with Staggered Letter Wave (Option 4) & Live Scroll-Spy */}
      <nav
        aria-label="Secciones de portada"
        className="hidden md:flex flex-col items-end justify-center gap-9 lg:gap-11 absolute right-0 top-1/2 -translate-y-1/2 z-20 py-4"
      >
        {SIDE_RAIL_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <Link
              key={item.id}
              href={item.href}
              aria-label={item.label}
              aria-current={isActive ? "location" : undefined}
              className={`store-rail-item group relative flex items-center justify-center pr-5 lg:pr-6 py-2.5 text-[12px] lg:text-[13px] tracking-[0.06em] transition-colors ${
                isActive
                  ? "font-bold text-[#14161a]"
                  : "font-medium text-[#8e9299] hover:text-[#14161a]"
              }`}
            >
              <span
                aria-hidden="true"
                className="[writing-mode:vertical-rl] rotate-180 inline-flex leading-none"
              >
                {Array.from(item.label).map((char, charIndex) => (
                  <span
                    key={`${item.id}-${charIndex}`}
                    className="store-rail-char"
                    style={{ "--char-index": charIndex } as React.CSSProperties}
                  >
                    {char === " " ? "\u00A0" : char}
                  </span>
                ))}
              </span>
              <span
                aria-hidden="true"
                className={`absolute right-0 inset-y-0.5 w-[4px] transition-colors duration-200 ${
                  isActive
                    ? "bg-[#14161a]"
                    : "bg-transparent group-hover:bg-[#14161a]/40"
                }`}
              />
            </Link>
          );
        })}
      </nav>

      {/* Bottom-Left Architectural Studio Phone Anchor */}
      <div className="relative z-10 max-w-[1600px] mx-auto w-full px-6 sm:px-12 lg:px-16 xl:px-24 pb-7 sm:pb-10 pt-2 shrink-0">
        <div className="flex items-center gap-4">
          <span aria-hidden="true" className="w-[2.5px] h-6 bg-[#222428] shrink-0" />
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Contactar por WhatsApp al ${formattedPhone}`}
            className="text-[15px] sm:text-[16.5px] font-extrabold tracking-[0.03em] text-[#222428] hover:opacity-70 transition-opacity tabular-nums"
          >
            {formattedPhone}
          </a>
        </div>
      </div>
    </div>
  );
}
