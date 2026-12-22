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
    <div className="store-motion relative w-full min-h-[196px] sm:min-h-[250px] md:min-h-[540px] lg:min-h-[600px] pt-12 sm:pt-14 md:pt-[78px] overflow-hidden bg-[#0b0e13] text-white flex items-center select-none">
      {/* Mobile scaled-down studio photograph (stays cleanly below header & right of copy) */}
      <div
        role="img"
        aria-label="Ecosistema PulsoTech de audífonos, smartwatch y powerbank en estudio"
        className="md:hidden absolute inset-0 bg-no-repeat"
        style={{
          backgroundImage: `url("${heroBgUrl}")`,
          backgroundSize: "92% auto",
          backgroundPosition: "118% 82%",
        }}
      />

      {/* Desktop full-bleed edge-to-edge studio photograph */}
      <div
        role="img"
        aria-label="Ecosistema PulsoTech de audífonos, smartwatch y powerbank en estudio"
        className="hidden md:block absolute inset-0 bg-no-repeat bg-cover bg-[82%_center] lg:bg-[right_center]"
        style={{ backgroundImage: `url("${heroBgUrl}")` }}
      />

      {/* Seamless Dark Studio Scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 md:hidden"
        style={{
          background:
            "linear-gradient(90deg, #0b0e13 0%, rgba(11, 14, 19, 0.96) 36%, rgba(11, 14, 19, 0.58) 54%, rgba(11, 14, 19, 0.08) 76%, rgba(11, 14, 19, 0) 100%), linear-gradient(180deg, rgba(11, 14, 19, 0.82) 0%, rgba(11, 14, 19, 0.1) 30%, rgba(11, 14, 19, 0) 78%, rgba(11, 14, 19, 0.3) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, #0b0e13 0%, rgba(11, 14, 19, 0.94) 24%, rgba(11, 14, 19, 0.68) 44%, rgba(11, 14, 19, 0.14) 66%, rgba(11, 14, 19, 0) 100%), linear-gradient(180deg, rgba(11, 14, 19, 0.72) 0%, rgba(11, 14, 19, 0.14) 22%, rgba(11, 14, 19, 0) 76%, rgba(11, 14, 19, 0.42) 100%)",
        }}
      />

      {/* Aligned Editorial Content Container */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 py-4 sm:py-7 md:py-16 lg:py-20">
        <div className="store-hero-copy max-w-[56%] sm:max-w-[52%] md:max-w-[490px] flex flex-col items-start text-left">
          <h1 className="text-[16.5px] sm:text-[23px] md:text-[clamp(1.85rem,3.1vw,2.95rem)] font-extrabold tracking-[-0.028em] leading-[1.1] text-white">
            <span className="block">Todo tu equipo,</span>
            <span className="block">en un solo lugar.</span>
          </h1>

          <p className="mt-1.5 sm:mt-2.5 md:mt-4 text-[10px] sm:text-[12.5px] md:text-[15px] leading-[1.42] md:leading-[1.65] text-[#c2cad7] max-w-[185px] sm:max-w-[300px] md:max-w-[420px]">
            Audífonos, wearables, energía y periféricos originales para tu día a día.
          </p>

          <div className="mt-3 sm:mt-4 md:mt-6">
            <Link
              href="#catalogo"
              className="store-btn-sheen group inline-flex items-center justify-center gap-1.5 md:gap-2 h-[29px] sm:h-[34px] md:h-[42px] px-3 sm:px-4 md:px-5 rounded-[4px] md:rounded-[6px] bg-white hover:bg-[#edf0f5] text-[#111317] text-[9.5px] sm:text-[10.5px] md:text-[12px] font-bold uppercase tracking-[0.08em] shadow-[0_8px_18px_-6px_rgba(0,0,0,0.5)] transition-all duration-200"
            >
              <span>Ver productos</span>
              <ArrowRight
                aria-hidden="true"
                className="w-2.5 h-2.5 sm:w-3 sm:h-3 md:w-3.5 md:h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
