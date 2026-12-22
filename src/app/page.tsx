"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import SocialRail from "@/components/SocialRail";
import HeroSection from "@/components/HeroSection";
import CategoryNavShowcase from "@/components/CategoryNavShowcase";
import ProductCatalog from "@/components/ProductCatalog";
import EcosystemSpotlight from "@/components/EcosystemSpotlight";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#14161a]">
      <Navbar isTransparent={true} />
      <SocialRail />

      <main className="flex-1">
        {/* 1. Portada de estudio a ancho completo */}
        <section id="inicio" className="relative w-full">
          <HeroSection />
        </section>

        {/* 2. Categorías con medallones limpios sobre fondo blanco */}
        <CategoryNavShowcase />

        {/* 3. Catálogo PulsoTech con fichas técnicas limpias */}
        <ProductCatalog />

        {/* 4. Respaldo y confianza PulsoTech */}
        <EcosystemSpotlight />
      </main>

      <Footer />
    </div>
  );
}
