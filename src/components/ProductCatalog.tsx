"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import { useProducts } from "@/context/ProductsContext";
import ProductCard from "./ProductCard";
import Link from "next/link";
import { productHref } from "@/lib/catalog-links";
import { searchSuggestions, matchesCatalogSearch } from "@/lib/catalog-discovery";
import { getAssetUrl } from "@/utils/paths";
import AudioFiltersPanel from "./AudioFiltersPanel";
import {
  type AudioFilters,
  DEFAULT_AUDIO_FILTERS,
  AUDIO_TYPE_OPTIONS,
  AUDIO_ANC_OPTIONS,
  AUDIO_PLAYBACK_OPTIONS,
  matchesAudioFilters,
} from "@/lib/audio-filters";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { matchesProductCategory, isAudioCategory } from "@/lib/categories";
import { catalogPriceCeiling, matchesBrand, sortCatalog } from "@/lib/catalog-filter";
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  ArrowLeft,
  X,
  Filter,
  Check,
} from "lucide-react";
import { getBrandLogo } from "@/lib/brand-media";
import BrandLogoImage from "./BrandLogoImage";

interface ProductCatalogProps {
  externalSelectedCategory?: string;
  onCategoryChange?: (category: string) => void;
  externalSearchQuery?: string;
  onSearchQueryChange?: (query: string) => void;
  alwaysShowSidebar?: boolean;
  onBack?: () => void;
}

export default function ProductCatalog({
  externalSelectedCategory,
  onCategoryChange,
  externalSearchQuery,
  onSearchQueryChange,
  alwaysShowSidebar = false,
  onBack,
}: ProductCatalogProps = {}) {
  const { products, brands, brandLogos, categories, isLoading } = useProducts();
  const [internalCategory, setInternalCategory] = useState("todos");
  const selectedCategory = externalSelectedCategory ?? internalCategory;
  const setSelectedCategory = (category: string) => {
    setInternalCategory(category);
    setAudioFilters(DEFAULT_AUDIO_FILTERS);
    onCategoryChange?.(category);
  };

  const [selectedBrand, setSelectedBrand] = useState<string>("todas");
  const [priceRange, setPriceRange] = useState<"all" | "under50" | "50to100" | "over100" | "custom">("all");
  const [customMaxPrice, setCustomMaxPrice] = useState<number | null>(null);
  const baseSearchQuery = externalSearchQuery ?? "";
  const [searchDraft, setSearchDraft] = useState<{ base: string; value: string } | null>(null);
  const searchQuery = searchDraft && searchDraft.base === baseSearchQuery ? searchDraft.value : baseSearchQuery;
  const setSearchQuery = (value: string) => {
    setSearchDraft({ base: baseSearchQuery, value });
    onSearchQueryChange?.(value);
  };
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBox = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleHeaderSearch = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      const next = typeof customEvent.detail === "string" ? customEvent.detail : "";
      setSearchDraft({ base: baseSearchQuery, value: next });
    };
    window.addEventListener("pulsotech:search", handleHeaderSearch);
    return () => window.removeEventListener("pulsotech:search", handleHeaderSearch);
  }, [baseSearchQuery]);
  const compactFilters = alwaysShowSidebar ? false : products.length < 9;
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");
  const [showOutOfStock, setShowOutOfStock] = useState(false);
  const [onlyNew, setOnlyNew] = useState(false);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [audioFilters, setAudioFilters] = useState<AudioFilters>(DEFAULT_AUDIO_FILTERS);
  const filtersDialogRef = useRef<HTMLDialogElement>(null);
  const priceCeiling = catalogPriceCeiling(products);
  const maxPrice = customMaxPrice === null ? priceCeiling : Math.min(customMaxPrice, priceCeiling);

  const hasAnyInStock = useMemo(
    () => products.some((product) => (product.stockCount ?? 0) > 0 && product.inStock !== false),
    [products]
  );

  // Si temporalmente no hay unidades en stock, mostramos igual los modelos con su estado real en vez de dejar 0 productos.
  const effectiveShowOutOfStock = showOutOfStock || !hasAnyInStock;

  const availableProducts = useMemo(() => products.filter((product) =>
    effectiveShowOutOfStock || ((product.stockCount ?? 0) > 0 && product.inStock !== false)
  ), [products, effectiveShowOutOfStock]);

  // Las marcas se limitan a la categoría actual; las categorías permiten cambiarla.
  const baseProducts = useMemo(() => {
    return availableProducts.filter((product) =>
      matchesProductCategory(product.category || "", selectedCategory)
    );
  }, [availableProducts, selectedCategory]);

  const showAudioFilters =
    isAudioCategory(selectedCategory) ||
    isAudioCategory(searchQuery) ||
    /audifon|audífon|earbud|buds|auricular|headphone/i.test(searchQuery);
  const hasAudioFilters = showAudioFilters && Object.values(audioFilters).some((value) => value !== "all");

  const allCategories = useMemo(() => {
    const categoryNames = new Map<string, string>();
    availableProducts.forEach((product) => {
      const name = product.category?.trim();
      if (name) categoryNames.set(name.toLowerCase(), name);
    });
    if (categoryNames.size === 0) {
      categories.forEach((category) => {
        const name = category.trim();
        if (name) categoryNames.set(name.toLowerCase(), name);
      });
    }
    return Array.from(categoryNames.values());
  }, [availableProducts, categories]);

  // Lista dinámica de marcas con productos en stock (filtradas por categoría y búsqueda actual para la barra superior)
  const searchScopedProducts = useMemo(() => {
    if (!searchQuery.trim()) return baseProducts;
    return baseProducts.filter((product) => matchesCatalogSearch(product, searchQuery));
  }, [baseProducts, searchQuery]);

  const allBrands = useMemo(() => {
    const map = new Map<string, string>();
    searchScopedProducts.forEach((p) => {
      if (p.brand && p.brand.trim()) map.set(p.brand.trim().toLowerCase(), p.brand.trim());
    });
    if (map.size === 0) {
      baseProducts.forEach((p) => {
        if (p.brand && p.brand.trim()) map.set(p.brand.trim().toLowerCase(), p.brand.trim());
      });
    }
    if (map.size === 0) {
      (brands || []).forEach((b) => {
        if (b && b.trim()) map.set(b.trim().toLowerCase(), b.trim());
      });
    }
    return Array.from(map.values());
  }, [brands, baseProducts, searchScopedProducts]);

  useBodyScrollLock(isMobileFiltersOpen);

  useEffect(() => {
    if (!isMobileFiltersOpen) return;
    const dialog = filtersDialogRef.current;
    const previousFocus = document.activeElement;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const handleResize = () => { if (desktop.matches && !compactFilters) setIsMobileFiltersOpen(false); };
    if (dialog && !dialog.open) dialog.showModal();
    handleResize();
    desktop.addEventListener("change", handleResize);
    return () => {
      desktop.removeEventListener("change", handleResize);
      if (dialog?.open) dialog.close();
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [isMobileFiltersOpen, compactFilters]);

  // Filter products logic
  const productsMatchingGeneralFilters = useMemo(() => {
    return baseProducts.filter((product) => {
      // Category filter
      if (!matchesProductCategory(product.category || "", selectedCategory)) return false;

      // Brand filter
      if (!matchesBrand(product, selectedBrand)) return false;

      // Price filter
      if (priceRange === "under50" && product.price > 50) return false;
      if (priceRange === "50to100" && (product.price < 50 || product.price > 100)) return false;
      if (priceRange === "over100" && product.price <= 100) return false;
      if (priceRange === "custom" && product.price > maxPrice) return false;

      // New releases
      if (onlyNew && !product.isNew) return false;

      if (!matchesCatalogSearch(product, searchQuery)) return false;

      return true;
    });
  }, [
    baseProducts,
    selectedCategory,
    selectedBrand,
    priceRange,
    maxPrice,
    onlyNew,
    searchQuery,
  ]);

  const audioFilterProducts = useMemo(() => productsMatchingGeneralFilters.filter((product) =>
    isAudioCategory(product.category || "")
  ), [productsMatchingGeneralFilters]);

  const filteredProducts = useMemo(() => hasAudioFilters
    ? audioFilterProducts.filter((product) => matchesAudioFilters(product, audioFilters))
    : productsMatchingGeneralFilters,
  [hasAudioFilters, audioFilterProducts, audioFilters, productsMatchingGeneralFilters]);

  // Sort products
  const sortedProducts = useMemo(() => sortCatalog(filteredProducts, sortBy), [filteredProducts, sortBy]);
  const suggestions = searchSuggestions(baseProducts, searchQuery);

  const hasActiveFilters =
    hasAudioFilters ||
    selectedCategory !== "todos" ||
    selectedBrand !== "todas" ||
    priceRange !== "all" ||
    showOutOfStock ||
    onlyNew ||
    searchQuery !== "";

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedCategory !== "todos") count++;
    if (selectedBrand !== "todas") count++;
    if (priceRange !== "all") count++;
    if (showOutOfStock) count++;
    if (onlyNew) count++;
    if (searchQuery.trim() !== "") count++;
    if (showAudioFilters) count += Object.values(audioFilters).filter((value) => value !== "all").length;
    return count;
  }, [selectedCategory, selectedBrand, priceRange, showOutOfStock, onlyNew, searchQuery, showAudioFilters, audioFilters]);

  const clearAllFilters = () => {
    setAudioFilters(DEFAULT_AUDIO_FILTERS);
    setSelectedCategory("todos");
    setSelectedBrand("todas");
    setPriceRange("all");
    setCustomMaxPrice(null);
    setShowOutOfStock(false);
    setOnlyNew(false);
    setSearchQuery("");
    setSortBy("featured");
  };

  const isAudioCat = isAudioCategory(selectedCategory);

  const isChargerCat =
    selectedCategory !== "todos" &&
    (selectedCategory.toLowerCase().includes("cargador") ||
      selectedCategory.toLowerCase().includes("powerbank"));

  const categoryTitle = isAudioCat
    ? "Catálogo de Audífonos"
    : isChargerCat
    ? "Catálogo de Cargadores Portátiles"
    : selectedCategory !== "todos"
    ? `Catálogo: ${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}`
    : "Catálogo";

  const breadcrumbLabel = isAudioCat
    ? "Audífonos"
    : isChargerCat
    ? "Cargadores Portátiles"
    : selectedCategory !== "todos"
    ? selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)
    : "Catálogo de Productos";

  return (
    <section id="catalogo" className={`w-full ${alwaysShowSidebar ? "bg-[#fbfbfd] py-5 sm:py-8" : "bg-white py-10 sm:py-16"}`}>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 lg:pr-24">
      {alwaysShowSidebar ? (
        /* Dedicated Catalog/Search Top: Left Back Arrow + Brand Logos & Names Strip */
        <div className="mb-6 sm:mb-7 pb-5 border-b border-[#e7eaef]">
          <div className="flex items-center gap-4 sm:gap-6">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label="Volver"
                className="shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#e3e6ec] bg-white text-[#14161a] hover:bg-[#14161a] hover:text-white hover:border-[#14161a] shadow-2xs transition-colors cursor-pointer"
                title="Volver"
              >
                <ArrowLeft aria-hidden="true" className="w-4 h-4" />
              </button>
            )}

            {/* Horizontal Brand Logos & Names Showcase */}
            <div
              aria-label="Marcas disponibles"
              className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto py-0.5 flex-1 min-w-0"
            >
              {allBrands.length > 1 && (
                <button
                  type="button"
                  onClick={() => setSelectedBrand("todas")}
                  className={`shrink-0 min-w-[100px] sm:min-w-[116px] px-3.5 py-3 rounded-2xl border bg-white flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                    selectedBrand === "todas"
                      ? "border-[#14161a] ring-1 ring-[#14161a] shadow-xs"
                      : "border-[#e7eaef] hover:border-[#c6cdd8]"
                  }`}
                >
                  <div className="h-12 sm:h-14 flex items-center justify-center">
                    <span className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#14161a]">
                      Todas
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-[#5b616d] leading-none">
                    {searchScopedProducts.length} {searchScopedProducts.length === 1 ? "equipo" : "equipos"}
                  </span>
                </button>
              )}

              {allBrands.map((brandName) => {
                const logoSrc = getBrandLogo(brandLogos, brandName);
                const isSelected = selectedBrand.toLowerCase() === brandName.toLowerCase();
                return (
                  <button
                    key={brandName}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedBrand(isSelected ? "todas" : brandName.toLowerCase())}
                    className={`shrink-0 min-w-[112px] sm:min-w-[132px] px-3.5 py-3 rounded-2xl border bg-white flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                      isSelected
                        ? "border-[#14161a] ring-1 ring-[#14161a] shadow-xs"
                        : "border-[#e7eaef] hover:border-[#c6cdd8]"
                    }`}
                  >
                    <div className="h-12 sm:h-14 w-full flex items-center justify-center">
                      {logoSrc ? (
                        <BrandLogoImage
                          src={logoSrc}
                          alt={brandName}
                          className="max-h-12 sm:max-h-14 max-w-[104px] w-auto h-auto object-contain"
                        />
                      ) : (
                        <span className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg bg-[#f4f5f7] text-[13px] font-extrabold tracking-tight text-[#14161a] uppercase">
                          {brandName}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-[#14161a] truncate max-w-[108px] leading-none">
                      {brandName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
      /* Home Catalog Title Header */
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-6 sm:mb-8 pb-5 sm:pb-6 border-b border-[#e7eaef]">
        <div className="space-y-1.5 text-left">
          <h2 className="text-2xl sm:text-[30px] font-extrabold tracking-[-0.03em] text-[#14161a]">
            {selectedCategory === "todos" ? "Catálogo" : categoryTitle}
          </h2>
          <p className="text-sm text-[#5b616d] max-w-2xl leading-relaxed">
            Equipos verificados y nuevos ingresos de catálogo.
          </p>
        </div>

        {/* Search Input (mobile only — desktop uses the header search bar) */}
        <div ref={searchBox} className="md:hidden relative w-full shrink-0" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setSearchFocused(false); }}>
          <Search className="w-4 h-4 text-[#8a909c] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            aria-label="Buscar productos"
            placeholder="Buscar modelo o marca"
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setSearchFocused(true); }}
            onFocus={() => setSearchFocused(true)}
            onKeyDown={(event) => { if (event.key === "Escape") setSearchFocused(false); if (event.key === "ArrowDown" && suggestions.length) { event.preventDefault(); searchBox.current?.querySelector<HTMLAnchorElement>("nav a")?.focus(); } }}
            className="w-full min-h-11 sm:min-h-0 pl-10 pr-9 py-2.5 rounded-full bg-[#f5f6f8] border border-[#e7eaef] text-base sm:text-xs font-medium text-[#14161a] placeholder-[#8a909c] focus:outline-none focus:bg-white focus:border-[#14161a] transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black cursor-pointer"
              aria-label="Limpiar búsqueda"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          {searchFocused && searchQuery.trim() && suggestions.length > 0 && <nav aria-label="Resultados rápidos" className="absolute top-full left-0 right-0 mt-2 z-20 rounded-xl border border-neutral-200 bg-white shadow-lg overflow-hidden">
            {suggestions.map((product) => <Link key={product.id} href={productHref(product)} onClick={() => setSearchFocused(false)} className="flex items-center gap-3 p-3 hover:bg-neutral-50 focus:bg-neutral-100">
              <img src={getAssetUrl(product.colors?.[0]?.image || product.images?.[0] || "/placeholder-earbuds.svg")} alt="" className="w-11 h-11 shrink-0 object-contain" />
              <div className="min-w-0"><p className="text-xs font-semibold truncate">{product.name}</p><p className="text-xs text-neutral-500 mt-1">S/ {product.price.toFixed(2)}</p></div>
            </Link>)}
          </nav>}
        </div>
      </div>
      )}

      {/* Main Two-Column E-Commerce Layout: Vertical Filters (Left) + Grid (Right) */}
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
        {/* Left Column: Vertical Sidebar Filters (Desktop) */}
        <aside className={`${compactFilters ? "hidden" : "hidden lg:block"} w-64 lg:w-72 shrink-0 bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-2xs space-y-6 sticky top-24`}>
          {/* Header of filters sidebar */}
          <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-neutral-950" />
              <h3 className="font-extrabold text-sm text-neutral-950 uppercase tracking-wider">
                Filtros
              </h3>
            </div>
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="text-[11px] font-bold text-neutral-500 hover:text-black underline cursor-pointer"
              >
                Limpiar todo
              </button>
            )}
          </div>

          {/* 1. Price Range Filters (Aproximado de Precios) */}
          <div className="space-y-3 pb-5 border-b border-neutral-100">
            <h4 className="text-xs font-black text-neutral-950 uppercase tracking-wider">
              Rango de Precio
            </h4>

            {/* Quick Price Ranges */}
            <div className="space-y-1.5">
              {[
                { id: "all", label: "Todos los precios" },
                { id: "under50", label: "Hasta S/ 50" },
                { id: "50to100", label: "S/ 50 a S/ 100" },
                { id: "over100", label: "Más de S/ 100" },
              ].map((range) => (
                <button
                  key={range.id}
                  onClick={() => setPriceRange(range.id as typeof priceRange)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                    priceRange === range.id
                      ? "bg-neutral-950 text-white font-bold"
                      : "text-neutral-700 hover:bg-neutral-50 hover:text-neutral-950"
                  }`}
                >
                  <span>{range.label}</span>
                  {priceRange === range.id && <Check className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>

            {/* Interactive Slider for Max Price */}
            <div className="pt-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-neutral-500 font-medium">Aproximado máx:</span>
                <span className="font-black text-neutral-950 bg-neutral-100 px-2 py-0.5 rounded-md">
                  S/ {maxPrice}.00
                </span>
              </div>
              <input
                type="range"
                aria-label="Precio máximo"
                min={0}
                max={priceCeiling}
                step={5}
                value={maxPrice}
                onChange={(e) => {
                  setPriceRange("custom");
                  setCustomMaxPrice(Number(e.target.value));
                }}
                className="w-full accent-neutral-950 cursor-pointer h-1.5 bg-neutral-200 rounded-lg appearance-none"
              />
              <div className="flex justify-between text-[10px] text-neutral-400 font-bold">
                <span>S/ 0</span>
                <span>S/ {priceCeiling}</span>
              </div>
            </div>
          </div>

          {/* 2. Brand Filter (Dinámico) */}
          <div className="space-y-2.5 pb-5 border-b border-neutral-100">
            <h4 className="text-xs font-black text-neutral-950 uppercase tracking-wider">
              Marca
            </h4>
            <div className="space-y-1.5">
              <button
                onClick={() => setSelectedBrand("todas")}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                  selectedBrand === "todas"
                    ? "bg-neutral-950 text-white font-bold"
                    : "text-neutral-700 hover:bg-neutral-50 hover:text-neutral-950"
                }`}
              >
                <span>Todas las marcas</span>
                {selectedBrand === "todas" ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <span className="text-[10px] text-neutral-400 font-bold">{baseProducts.length}</span>
                )}
              </button>

              {allBrands.map((brandName) => {
                const count = baseProducts.filter(
                  (p) => p.brand?.toLowerCase() === brandName.toLowerCase()
                ).length;
                const isSelected = selectedBrand.toLowerCase() === brandName.toLowerCase();
                return (
                  <button
                    key={brandName}
                    onClick={() => setSelectedBrand(brandName.toLowerCase())}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? "bg-neutral-950 text-white font-bold"
                        : "text-neutral-700 hover:bg-neutral-50 hover:text-neutral-950"
                    }`}
                  >
                    <span>{brandName}</span>
                    {isSelected ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <span className="text-[10px] text-neutral-400 font-bold">{count}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Category Filter (Dinámico) */}
          <div className="space-y-2.5 pb-5 border-b border-neutral-100">
            <h4 className="text-xs font-black text-neutral-950 uppercase tracking-wider">
              Categoría
            </h4>
            <div className="space-y-1.5">
              <button
                onClick={() => setSelectedCategory("todos")}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                  selectedCategory === "todos"
                    ? "bg-neutral-950 text-white font-bold"
                    : "text-neutral-700 hover:bg-neutral-50 hover:text-neutral-950"
                }`}
              >
                <span>Todos los productos</span>
                <span className="text-[10px] font-bold opacity-75">{availableProducts.length}</span>
              </button>

              {allCategories.map((catName) => {
                const count = availableProducts.filter(
                  (p) => matchesProductCategory(p.category || "", catName)
                ).length;
                const isSelected = selectedCategory !== "todos" && matchesProductCategory(catName, selectedCategory);
                return (
                  <button
                    key={catName}
                    onClick={() => setSelectedCategory(catName.toLowerCase())}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? "bg-neutral-950 text-white font-bold"
                        : "text-neutral-700 hover:bg-neutral-50 hover:text-neutral-950"
                    }`}
                  >
                    <span>{catName}</span>
                    <span className="text-[10px] font-bold opacity-75">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {showAudioFilters && (
            <AudioFiltersPanel filters={audioFilters} onChange={setAudioFilters} products={audioFilterProducts} className="pb-5 border-b border-neutral-100" />
          )}

          {/* 4. Availability Filter */}
          <div className="space-y-2">
            <h4 className="text-xs font-black text-neutral-950 uppercase tracking-wider">
              Disponibilidad
            </h4>
            <label className="flex items-center gap-2.5 text-xs font-medium text-neutral-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showOutOfStock}
                onChange={(e) => setShowOutOfStock(e.target.checked)}
                className="w-4 h-4 rounded border-neutral-300 accent-neutral-950"
              />
              <span>Mostrar productos agotados</span>
            </label>
            <label className="flex items-center gap-2.5 text-xs font-medium text-neutral-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyNew}
                onChange={(e) => setOnlyNew(e.target.checked)}
                className="w-4 h-4 rounded border-neutral-300 accent-neutral-950"
              />
              <span>Nuevos lanzamientos</span>
            </label>
          </div>
        </aside>

        {/* Right Column: Main Products Area */}
        <div className="flex-1 min-w-0 w-full space-y-4 sm:space-y-6">
          {/* Top Sort and Active Summary Bar */}
          <div className="flex flex-col gap-3 bg-white p-3.5 sm:p-4 rounded-2xl border border-neutral-200/80 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center justify-between sm:justify-start gap-2.5">
                {/* Mobile Filter Button */}
                <button
                  onClick={() => setIsMobileFiltersOpen(true)}
                  aria-haspopup="dialog"
                  aria-expanded={isMobileFiltersOpen}
                  className={`${compactFilters ? "" : "lg:hidden"} min-h-11 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-neutral-200 bg-white text-neutral-950 font-semibold text-xs cursor-pointer`}
                >
                  <Filter className="w-3.5 h-3.5" />
                  <span>Filtros</span>
                  {activeFiltersCount > 0 && (
                    <span className="w-4 h-4 rounded-full bg-[#14161a] text-white text-[10px] font-bold inline-flex items-center justify-center">
                      {activeFiltersCount}
                    </span>
                  )}
                </button>

                <span className="font-extrabold text-neutral-900 text-xs sm:text-sm">
                  {sortedProducts.length}{" "}
                  {sortedProducts.length === 1 ? "producto" : "productos"}
                </span>
              </div>

              {/* Sort Dropdown */}
              <div className="flex min-w-0 items-center gap-1.5 sm:gap-2 text-xs">
                <span className="text-neutral-500 font-medium hidden sm:inline">Ordenar:</span>
                <div className="flex w-full sm:w-auto min-w-0 items-center gap-1.5 border border-neutral-200 rounded-xl px-3 py-2.5 sm:py-1.5 bg-neutral-50">
                  <ArrowUpDown className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                  <select
                    aria-label="Ordenar productos"
                    value={sortBy}
                    onChange={(e) =>
                      setSortBy(
                        e.target.value as "featured" | "price-asc" | "price-desc"
                      )
                    }
                    className="w-full sm:w-auto min-w-0 bg-transparent text-base sm:text-xs font-bold text-neutral-800 focus:outline-none cursor-pointer"
                  >
                    <option value="featured">Destacados</option>
                    <option value="price-asc">Precio: Menor a mayor</option>
                    <option value="price-desc">Precio: Mayor a menor</option>
                  </select>
                </div>
              </div>
            </div>

            {hasActiveFilters && (
              <div className="flex items-center gap-1.5 flex-wrap pt-2.5 border-t border-neutral-100 text-xs">
                <span className="text-neutral-400 text-[11px] font-medium">Activos:</span>
                {searchQuery.trim() && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label={`Quitar búsqueda: ${searchQuery.trim()}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#14161a] text-white text-[11px] font-bold cursor-pointer"
                  >
                    Búsqueda: &ldquo;{searchQuery.trim()}&rdquo;
                    <X aria-hidden="true" className="w-3 h-3" />
                  </button>
                )}
                {selectedCategory !== "todos" && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("todos")}
                    aria-label={`Quitar categoría: ${breadcrumbLabel}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100 text-neutral-800 text-[11px] font-bold cursor-pointer"
                  >
                    {breadcrumbLabel}
                    <X aria-hidden="true" className="w-3 h-3" />
                  </button>
                )}
                {showAudioFilters && ([
                  { key: "type", options: AUDIO_TYPE_OPTIONS },
                  { key: "anc", options: AUDIO_ANC_OPTIONS },
                  { key: "playback", options: AUDIO_PLAYBACK_OPTIONS },
                ] as const).map(({ key, options }) => audioFilters[key] !== "all" && (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAudioFilters((previous) => ({ ...previous, [key]: "all" }))}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100 text-neutral-800 text-[11px] font-bold cursor-pointer"
                    aria-label={`Quitar filtro: ${options.find((option) => option.value === audioFilters[key])?.label}`}
                  >
                    {options.find((option) => option.value === audioFilters[key])?.label}
                    <X aria-hidden="true" className="w-3 h-3" />
                  </button>
                ))}
                {selectedBrand !== "todas" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100 text-neutral-800 text-[11px] font-bold">
                    {selectedBrand}
                    <X
                      className="w-3 h-3 cursor-pointer hover:text-black"
                      onClick={() => setSelectedBrand("todas")}
                    />
                  </span>
                )}
                {priceRange !== "all" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100 text-neutral-800 text-[11px] font-bold">
                    {priceRange === "under50" && "Hasta S/ 50"}
                    {priceRange === "50to100" && "S/ 50 - S/ 100"}
                    {priceRange === "over100" && "Más de S/ 100"}
                    {priceRange === "custom" && `Hasta S/ ${maxPrice}`}
                    <X
                      className="w-3 h-3 cursor-pointer hover:text-black"
                      onClick={() => setPriceRange("all")}
                    />
                  </span>
                )}
                {showOutOfStock && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100 text-neutral-800 text-[11px] font-bold">
                    Incluye Agotados
                    <X
                      className="w-3 h-3 cursor-pointer hover:text-black"
                      onClick={() => setShowOutOfStock(false)}
                    />
                  </span>
                )}
                {onlyNew && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100 text-neutral-800 text-[11px] font-bold">
                    Nuevos
                    <X
                      className="w-3 h-3 cursor-pointer hover:text-black"
                      onClick={() => setOnlyNew(false)}
                    />
                  </span>
                )}
                <button
                  onClick={clearAllFilters}
                  className="text-[11px] font-bold text-neutral-500 hover:text-black underline ml-auto cursor-pointer"
                >
                  Limpiar todo
                </button>
              </div>
            )}
          </div>

          {/* Products Grid */}
          {isLoading && products.length === 0 ? (
            <div role="status" className="py-16 text-center text-sm text-neutral-500">Cargando productos...</div>
          ) : sortedProducts.length > 0 ? (
            <div className={`grid grid-cols-2 ${compactFilters ? "lg:grid-cols-3 xl:grid-cols-4" : "md:grid-cols-3"} gap-3 sm:gap-5`}>
              {sortedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 rounded-2xl border border-dashed border-neutral-200 bg-white p-8 space-y-2">
              <p className="text-neutral-900 font-extrabold text-base">
                No hay productos disponibles
              </p>
              <p className="text-neutral-500 text-xs">
                Pronto agregaremos nuevos productos y stock disponible.
              </p>
            </div>
          ) : (
            <div className="text-center py-20 rounded-2xl border border-dashed border-neutral-200 bg-white p-8">
              <p className="text-neutral-800 font-black text-base">
                No encontramos productos con esos filtros.
              </p>
              <p className="text-neutral-500 text-xs mt-1">
                Prueba ajustando los filtros o quitando alguna característica.
              </p>
              <button
                onClick={clearAllFilters}
                className="mt-4 px-6 py-2.5 rounded-xl bg-neutral-950 text-white text-xs font-black hover:bg-neutral-800 transition-colors shadow-sm cursor-pointer"
              >
                Ver todos los productos
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer Modal */}
      {isMobileFiltersOpen && (
        <dialog ref={filtersDialogRef} aria-labelledby="mobile-filters-title"
          onCancel={(event) => { event.preventDefault(); setIsMobileFiltersOpen(false); }}
          onClick={(event) => { if (event.target === event.currentTarget) setIsMobileFiltersOpen(false); }}
          className="fixed inset-0 m-0 h-dvh w-screen max-h-none max-w-none border-0 p-0 bg-transparent open:flex justify-end backdrop:bg-black/60 backdrop:backdrop-blur-xs">
          <div className="store-mobile-filters relative w-full max-w-[calc(100%-1rem)] sm:max-w-xs bg-white h-full p-5 sm:p-6 overflow-y-auto overscroll-contain space-y-6 shadow-2xl flex flex-col justify-between z-10 animate-in slide-in-from-right duration-200">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-neutral-950" />
                  <h3 id="mobile-filters-title" className="font-extrabold text-sm text-neutral-950 uppercase tracking-wider">
                    Filtros y Precios
                  </h3>
                </div>
                <button
                  autoFocus
                  onClick={() => setIsMobileFiltersOpen(false)}
                  className="p-2 rounded-xl text-neutral-500 hover:text-black hover:bg-neutral-100 transition-colors cursor-pointer"
                  aria-label="Cerrar filtros"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Price Filter Mobile */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-neutral-950 uppercase tracking-wider">
                  Rango de Precio
                </h4>
                <div className="space-y-1.5">
                  {[
                    { id: "all", label: "Todos los precios" },
                    { id: "under50", label: "Hasta S/ 50" },
                    { id: "50to100", label: "S/ 50 a S/ 100" },
                    { id: "over100", label: "Más de S/ 100" },
                  ].map((range) => (
                    <button
                      key={range.id}
                      onClick={() => setPriceRange(range.id as typeof priceRange)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        priceRange === range.id
                          ? "bg-neutral-950 text-white font-bold"
                          : "text-neutral-700 hover:bg-neutral-50"
                      }`}
                    >
                      <span>{range.label}</span>
                      {priceRange === range.id && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>

                <div className="pt-2 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-neutral-500 font-medium">Aproximado:</span>
                    <span className="font-black text-neutral-950 bg-neutral-100 px-2 py-0.5 rounded-md">
                      Hasta S/ {maxPrice}
                    </span>
                  </div>
                  <input
                    type="range"
                    aria-label="Precio máximo"
                    min={0}
                    max={priceCeiling}
                    step={5}
                    value={maxPrice}
                    onChange={(e) => {
                      setPriceRange("custom");
                      setCustomMaxPrice(Number(e.target.value));
                    }}
                    className="w-full accent-neutral-950 cursor-pointer h-2 bg-neutral-200 rounded-lg appearance-none"
                  />
                </div>
              </div>

              {/* Brand Filter Mobile */}
              <div className="space-y-2.5 pt-2 border-t border-neutral-100">
                <h4 className="text-xs font-black text-neutral-950 uppercase tracking-wider">
                  Marca
                </h4>
                <div className="space-y-1.5">
                  <button
                    onClick={() => setSelectedBrand("todas")}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between cursor-pointer ${
                      selectedBrand === "todas"
                        ? "bg-neutral-950 text-white font-bold"
                        : "text-neutral-700 hover:bg-neutral-50"
                    }`}
                  >
                    <span>Todas las marcas</span>
                    {selectedBrand === "todas" ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <span className="text-[10px] text-neutral-400 font-bold">{baseProducts.length}</span>
                    )}
                  </button>

                  {allBrands.map((brandName) => {
                    const count = baseProducts.filter(
                      (p) => p.brand?.toLowerCase() === brandName.toLowerCase()
                    ).length;
                    const isSelected = selectedBrand.toLowerCase() === brandName.toLowerCase();
                    return (
                      <button
                        key={brandName}
                        onClick={() => setSelectedBrand(brandName.toLowerCase())}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? "bg-neutral-950 text-white font-bold"
                            : "text-neutral-700 hover:bg-neutral-50"
                        }`}
                      >
                        <span>{brandName}</span>
                        {isSelected ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <span className="text-[10px] text-neutral-400 font-bold">{count}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Category Filter Mobile */}
              <div className="space-y-2.5 pt-2 border-t border-neutral-100">
                <h4 className="text-xs font-black text-neutral-950 uppercase tracking-wider">
                  Categoría
                </h4>
                <div className="space-y-1.5">
                  <button
                    onClick={() => setSelectedCategory("todos")}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between cursor-pointer ${
                      selectedCategory === "todos"
                        ? "bg-neutral-950 text-white font-bold"
                        : "text-neutral-700 hover:bg-neutral-50"
                    }`}
                  >
                    <span>Todos los productos</span>
                    <span className="text-[10px] font-bold opacity-75">{availableProducts.length}</span>
                  </button>

                  {allCategories.map((catName) => {
                    const count = availableProducts.filter(
                      (p) => matchesProductCategory(p.category || "", catName)
                    ).length;
                    const isSelected = selectedCategory !== "todos" && matchesProductCategory(catName, selectedCategory);
                    return (
                      <button
                        key={catName}
                        onClick={() => setSelectedCategory(catName.toLowerCase())}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? "bg-neutral-950 text-white font-bold"
                            : "text-neutral-700 hover:bg-neutral-50"
                        }`}
                      >
                        <span>{catName}</span>
                        <span className="text-[10px] font-bold opacity-75">{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {showAudioFilters && (
                <AudioFiltersPanel filters={audioFilters} onChange={setAudioFilters} products={audioFilterProducts} className="pt-2 border-t border-neutral-100" />
              )}

              {/* Availability Filter Mobile */}
              <div className="space-y-2.5 pt-2 border-t border-neutral-100">
                <h4 className="text-xs font-black text-neutral-950 uppercase tracking-wider">
                  Disponibilidad
                </h4>
                <label className="flex items-center gap-2.5 text-xs font-medium text-neutral-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showOutOfStock}
                    onChange={(e) => setShowOutOfStock(e.target.checked)}
                    className="w-4 h-4 rounded border-neutral-300 accent-neutral-950"
                  />
                  <span>Mostrar productos agotados</span>
                </label>
                <label className="flex items-center gap-2.5 text-xs font-medium text-neutral-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={onlyNew}
                    onChange={(e) => setOnlyNew(e.target.checked)}
                    className="w-4 h-4 rounded border-neutral-300 accent-neutral-950"
                  />
                  <span>Nuevos lanzamientos</span>
                </label>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-200 space-y-2 shrink-0">
              <button
                onClick={() => setIsMobileFiltersOpen(false)}
                className="w-full py-3.5 rounded-xl bg-neutral-950 text-white font-black text-xs uppercase tracking-wider shadow-sm active:scale-98 transition-all cursor-pointer"
              >
                Ver resultados ({sortedProducts.length})
              </button>
              {hasActiveFilters && (
                <button
                  onClick={clearAllFilters}
                  className="w-full py-2.5 rounded-xl border border-neutral-200 text-neutral-700 font-bold text-xs hover:bg-neutral-50 active:scale-98 transition-all cursor-pointer"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          </div>
        </dialog>
      )}
      </div>
    </section>
  );
}
