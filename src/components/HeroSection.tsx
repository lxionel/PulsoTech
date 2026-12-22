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

  const heroBgUrl = getAssetUrl("/images/banners/hero-ecosystem-studio.webp");

  return (
    <div className="store-motion relative w-full md:min-h-[560px] lg:min-h-[600px] pt-[70px] sm:pt-[78px] overflow-hidden bg-[#0b0e13] text-white flex flex-col md:flex-row md:items-center select-none">
      {/* Mobile clean top studio visual (zero text overlap on phones) */}
      <div className="relative md:hidden w-full h-[240px] sm:h-[300px] overflow-hidden shrink-0">
        <img
          src={heroBgUrl}
          alt="Ecosistema PulsoTech de audífonos, smartwatch y powerbank en estudio"
          fetchPriority="high"
          decoding="async"
          className="w-full h-full object-cover object-[76%_center] select-none pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(11, 14, 19, 0.45) 0%, rgba(11, 14, 19, 0) 28%, rgba(11, 14, 19, 0.72) 78%, #0b0e13 100%)",
          }}
        />
      </div>

      {/* Desktop full-bleed edge-to-edge studio photograph */}
      <div
        role="img"
        aria-label="Ecosistema PulsoTech de audífonos, smartwatch y powerbank en estudio"
        className="hidden md:block absolute inset-0 bg-no-repeat bg-cover bg-[82%_center] lg:bg-[right_center]"
        style={{ backgroundImage: `url("${heroBgUrl}")` }}
      />

      {/* Desktop seamless dark studio scrim */}
      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, #0b0e13 0%, rgba(11, 14, 19, 0.94) 24%, rgba(11, 14, 19, 0.68) 44%, rgba(11, 14, 19, 0.14) 66%, rgba(11, 14, 19, 0) 100%), linear-gradient(180deg, rgba(11, 14, 19, 0.72) 0%, rgba(11, 14, 19, 0.14) 22%, rgba(11, 14, 19, 0) 76%, rgba(11, 14, 19, 0.42) 100%)",
        }}
      />

      {/* Aligned Editorial Content Container */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 xl:px-20 pt-3 pb-11 sm:pb-14 md:py-16 lg:py-20">
        <div className="store-hero-copy max-w-[490px] flex flex-col items-start text-left">
          <h1 className="text-[clamp(1.85rem,3.1vw,2.95rem)] font-extrabold tracking-[-0.032em] leading-[1.08] text-white">
            <span className="block">Todo tu equipo,</span>
            <span className="block">en un solo lugar.</span>
          </h1>

          <p className="mt-3.5 sm:mt-4 text-[14px] sm:text-[15px] leading-[1.65] text-[#b9c2d0] max-w-[420px]">
            Audífonos, wearables, energía y periféricos originales seleccionados con criterio para tu día a día.
          </p>

          <div className="mt-6">
            <Link
              href="#catalogo"
              className="store-btn-sheen group inline-flex items-center justify-center gap-2 h-[42px] px-5 rounded-[6px] bg-white hover:bg-[#edf0f5] text-[#111317] text-[12px] font-bold uppercase tracking-[0.1em] shadow-[0_12px_24px_-10px_rgba(0,0,0,0.5)] transition-all duration-200"
            >
              <span>Ver productos</span>
              <ArrowRight
                aria-hidden="true"
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
