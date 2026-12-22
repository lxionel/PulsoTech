"use client";

import React from "react";
import { useSearchParams, useRouter } from "next/navigation";
import ProductCatalog from "@/components/ProductCatalog";
import Navbar from "@/components/Navbar";

export default function ProductCatalogWrapper() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const categoria = searchParams.get("categoria") || "todos";
  const query = (searchParams.get("q") || "").trim();

  const buildCatalogUrl = (nextCategory: string, nextQuery: string) => {
    const params = new URLSearchParams();
    if (nextCategory && nextCategory !== "todos") params.set("categoria", nextCategory);
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    const qs = params.toString();
    return qs ? `/catalogo/?${qs}` : "/catalogo/";
  };

  const handleCategoryChange = (newCategory: string) => {
    router.push(buildCatalogUrl(newCategory, ""));
  };

  const handleSearchQueryChange = (newQuery: string) => {
    router.replace(buildCatalogUrl(categoria, newQuery));
  };

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  return (
    <div id="seccion-categoria" className="w-full flex flex-col bg-[#fbfbfd] text-[#111113]">
      <Navbar currentCategory={categoria} initialSearchQuery={query} />

      <div className="w-full">
        <ProductCatalog
          externalSelectedCategory={categoria}
          onCategoryChange={handleCategoryChange}
          externalSearchQuery={query}
          onSearchQueryChange={handleSearchQueryChange}
          alwaysShowSidebar
          onBack={handleBack}
        />
      </div>
    </div>
  );
}
