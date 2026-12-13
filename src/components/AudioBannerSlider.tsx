"use client";

import Link from "next/link";
import { getAssetUrl } from "@/utils/paths";

export default function AudioBannerSlider() {
  return (
    <div
      role="region"
      aria-label="Sección de audífonos"
      className="store-motion w-full bg-[#f5f5f5] text-[#262626] overflow-hidden"
      style={{
        backgroundImage:
          "radial-gradient(circle at 70% 50%, #ffffff 0%, #f5f5f5 58%, #efefef 100%)",
      }}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 py-10 sm:py-14 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_320px] lg:grid-cols-[minmax(0,1fr)_380px] items-center gap-8">
        <div className="store-hero-copy max-w-xl flex flex-col items-start text-left">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8a8a8e]">
            Audio &amp; Sonido
          </p>
          <h1 className="mt-2.5 text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.08] text-[#262626]">
            Audífonos para cada momento
          </h1>
          <p className="mt-3.5 text-[13.5px] sm:text-sm text-[#8a8a8e] leading-[1.75] max-w-md">
            Modelos inalámbricos seleccionados por su comodidad, autonomía y claridad de sonido. Entregas coordinadas en Chimbote.
          </p>
          <Link
            href="#catalogo"
            className="mt-6 inline-flex items-center justify-center min-w-[160px] min-h-[44px] px-7 py-3 rounded-[5px] bg-[#2c2c2e] hover:bg-[#18181a] text-white font-semibold text-[11.5px] uppercase tracking-[0.16em] shadow-xs transition-all duration-200"
          >
            Ver modelos
          </Link>
        </div>

        <div className="hidden md:flex items-center justify-center">
          <div className="w-64 lg:w-72 aspect-square flex items-center justify-center">
            <img
              src={getAssetUrl("/images/banners/hero-headphones-studio.jpg")}
              alt="Audífonos inalámbricos negro mate"
              className="w-full h-full object-contain mix-blend-multiply rotate-[5deg] [mask-image:radial-gradient(closest-side,black_80%,transparent_100%)] select-none pointer-events-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
