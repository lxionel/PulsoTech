"use client";

import React from "react";
import { useSearchParams, useRouter } from "next/navigation";
import CategoryNavShowcase from "@/components/CategoryNavShowcase";
import ProductCatalog from "@/components/ProductCatalog";
import AudioBannerSlider from "@/components/AudioBannerSlider";
import HeroSection from "@/components/HeroSection";
import Navbar from "@/components/Navbar";
import { isAudioCategory } from "@/lib/categories";

export default function ProductCatalogWrapper() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const categoria = searchParams.get("categoria") || "todos";

  const showAudioBanner = isAudioCategory(categoria);

  const handleCategoryChange = (newCategory: string) => {
    router.push(`/catalogo/?categoria=${encodeURIComponent(newCategory)}#catalogo`);
  };

  const handleSectionChange = (newCat: string) => {
    if (newCat === categoria) {
      document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    router.push(`/catalogo/?categoria=${encodeURIComponent(newCat)}#seccion-categoria`);
  };

  return (
    <div className="w-full flex flex-col bg-[#fbfbfd] text-[#111113]">
      <Navbar currentCategory={categoria} />

      <section id="seccion-categoria" className="relative w-full bg-[#f5f5f5] overflow-hidden">
        {showAudioBanner ? <AudioBannerSlider /> : <HeroSection />}
      </section>

      <CategoryNavShowcase
        activeCategory={categoria}
        onSelectCategory={handleSectionChange}
        compact
      />

      <div className="w-full">
        <ProductCatalog
          externalSelectedCategory={categoria}
          onCategoryChange={handleCategoryChange}
        />
      </div>
    </div>
  );
}
