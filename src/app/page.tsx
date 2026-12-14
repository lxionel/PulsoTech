"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import EcosystemSpotlight from "@/components/EcosystemSpotlight";
import CategoryNavShowcase from "@/components/CategoryNavShowcase";
import ProductCatalog from "@/components/ProductCatalog";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[#fbfbfd] text-[#111113]">
      {/* Cabecera minimalista transparente integrada con el lienzo claro de portada */}
      <Navbar isTransparent={true} />

      <main className="flex-1">
        {/* 1. Portada de estudio minimalista a pantalla completa */}
        <section id="inicio" className="relative w-full">
          <HeroSection />
        </section>

        {/* 2. Vitrina oscura interactiva del ecosistema tecnológico */}
        <EcosystemSpotlight />

        {/* 3. Estructura editorial Bento de categorías */}
        <CategoryNavShowcase />

        {/* 4. Catálogo general de productos */}
        <ProductCatalog />
      </main>

      <Footer />
    </div>
  );
}
