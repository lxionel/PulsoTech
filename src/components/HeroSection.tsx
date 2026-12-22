"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAssetUrl } from "@/utils/paths";

export default function HeroSection() {
  useEffect(() => {
    document.documentElement.dataset.heroDark = "true";
    return () => {
      document.documentElement.dataset.heroDark = "false";
    };
  }, []);

  const heroImgUrl = getAssetUrl("/images/banners/hero-ecosystem-obsidian.webp");

  return (
    <div
      className="store-motion relative w-full min-h-[260px] sm:min-h-[340px] md:min-h-[580px] lg:min-h-[640px] xl:min-h-[680px] pt-14 sm:pt-16 md:pt-[86px] pb-5 sm:pb-8 md:pb-10 overflow-hidden text-white border-b border-white/[0.06] flex items-center select-none"
      style={{
        background:
          "linear-gradient(180deg, #0b0d11 0%, #0f1217 52%, #181c22 100%)",
      }}
    >
      {/* Full-bleed dark studio photograph: right-anchored full-height on desktop (no clipping), balanced cover below mobile header */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Mobile & Tablet full-bleed cover positioned cleanly below the mobile navbar */}
        <img
          src={heroImgUrl}
          alt="Ecosistema PulsoTech de audífonos, smartwatch AMOLED y powerbank en estudio oscuro"
          fetchPriority="high"
          decoding="async"
          className="md:hidden store-hero-pearl-mobile-mask absolute top-11 sm:top-12 inset-x-0 bottom-0 w-full h-[calc(100%-2.75rem)] sm:h-[calc(100%-3rem)] object-cover object-[86%_54%] select-none"
        />
        {/* Desktop full-height 16:9 composition anchored cleanly right with seamless left blend */}
        <img
          src={heroImgUrl}
          alt="Ecosistema PulsoTech de audífonos, smartwatch AMOLED y powerbank en estudio oscuro"
          fetchPriority="high"
          decoding="async"
          className="hidden md:block store-hero-pearl-mask absolute bottom-0 right-0 xl:right-[2%] h-[96%] lg:h-[98%] w-auto max-w-none object-contain select-none"
        />
      </div>

      {/* Soft dark readability veil on the left so crisp white typography pops effortlessly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 md:hidden"
        style={{
          background:
            "linear-gradient(90deg, rgba(11,13,17,0.92) 0%, rgba(11,13,17,0.68) 36%, rgba(11,13,17,0.16) 54%, rgba(11,13,17,0) 68%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(11,13,17,0.82) 0%, rgba(11,13,17,0.44) 30%, rgba(11,13,17,0) 50%)",
        }}
      />

      {/* Foreground Content: Larger, Refined Medium-Weight White Typography & Crisp White PulsoTech CTA */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20">
        <div className="store-hero-copy max-w-[190px] sm:max-w-[300px] md:max-w-[500px] lg:max-w-[560px] flex flex-col items-start text-left">
          <h1 className="text-[21px] sm:text-[32px] md:text-[clamp(2.8rem,4.35vw,4.15rem)] font-medium tracking-[-0.028em] leading-[1.07] text-white">
            <span className="block">Todo tu equipo,</span>
            <span className="block">en un solo lugar.</span>
          </h1>

          <div className="mt-4 sm:mt-6 md:mt-8">
            <Link
              href="#catalogo"
              className="store-btn-sheen group inline-flex items-center justify-center gap-1.5 md:gap-2 whitespace-nowrap h-[34px] sm:h-[40px] md:h-[46px] px-3.5 sm:px-5 md:px-6 rounded-[5px] md:rounded-[6px] bg-white hover:bg-[#eef1f5] text-[#111318] text-[9.5px] sm:text-[11px] md:text-[12px] font-semibold uppercase tracking-[0.07em] md:tracking-[0.08em] shadow-[0_14px_30px_-10px_rgba(0,0,0,0.65)] transition-all duration-200"
            >
              <span>Ver productos</span>
              <ArrowRight
                aria-hidden="true"
                className="w-3 h-3 md:w-3.5 md:h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
