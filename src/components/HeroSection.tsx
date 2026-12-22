"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAssetUrl } from "@/utils/paths";

export default function HeroSection() {
  useEffect(() => {
    document.documentElement.dataset.heroDark = "false";
    return () => {
      document.documentElement.dataset.heroDark = "false";
    };
  }, []);

  const heroBgUrl = getAssetUrl("/images/banners/hero-ecosystem-light.webp");

  return (
    <div className="store-motion relative w-full min-h-[228px] sm:min-h-[285px] md:min-h-[540px] lg:min-h-[585px] pt-12 sm:pt-14 md:pt-[78px] overflow-hidden bg-[#eff3f6] text-[#14161a] border-b border-[#e5e9ef] flex items-center select-none">
      {/* Mobile large crisp studio photograph positioned right of copy */}
      <div
        role="img"
        aria-label="Ecosistema PulsoTech de audífonos, smartwatch y powerbank en estudio claro"
        className="md:hidden absolute inset-0 bg-no-repeat"
        style={{
          backgroundImage: `url("${heroBgUrl}")`,
          backgroundSize: "114% auto",
          backgroundPosition: "126% 70%",
        }}
      />

      {/* Desktop full-bleed edge-to-edge pearl-white studio photograph */}
      <div
        role="img"
        aria-label="Ecosistema PulsoTech de audífonos, smartwatch y powerbank en estudio claro"
        className="hidden md:block absolute inset-0 bg-no-repeat bg-cover bg-[82%_center] lg:bg-[right_center]"
        style={{ backgroundImage: `url("${heroBgUrl}")` }}
      />

      {/* Seamless Pearl-White Studio Scrim (matching exact #eff3f6 left edge) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 md:hidden"
        style={{
          background:
            "linear-gradient(90deg, #eff3f6 0%, #eff3f6 32%, rgba(239, 243, 246, 0.58) 52%, rgba(239, 243, 246, 0) 74%)",
        }}
      />
      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, #eff3f6 0%, #eff3f6 20%, rgba(239, 243, 246, 0.68) 42%, rgba(239, 243, 246, 0) 64%)",
        }}
      />

      {/* Aligned Editorial Content Container */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 py-6 sm:py-8 md:py-16 lg:py-20">
        <div className="store-hero-copy max-w-[55%] sm:max-w-[52%] md:max-w-[490px] flex flex-col items-start text-left">
          <h1 className="text-[18.5px] sm:text-[25px] md:text-[clamp(1.95rem,3.1vw,2.95rem)] font-extrabold tracking-[-0.032em] leading-[1.08] text-[#14161a]">
            <span className="block">Todo tu equipo,</span>
            <span className="block">en un solo lugar.</span>
          </h1>

          <div className="mt-4 sm:mt-5 md:mt-6">
            <Link
              href="#catalogo"
              className="store-btn-sheen group inline-flex items-center justify-center gap-1.5 md:gap-2 h-[33px] sm:h-[38px] md:h-[42px] px-3.5 sm:px-4.5 md:px-5 rounded-[5px] md:rounded-[6px] bg-[#14161a] hover:bg-black text-white text-[10px] sm:text-[11px] md:text-[12px] font-bold uppercase tracking-[0.09em] shadow-[0_12px_24px_-10px_rgba(15,23,42,0.35)] transition-all duration-200"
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
