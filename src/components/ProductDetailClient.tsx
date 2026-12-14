"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/types";
import { STORE_SETTINGS } from "@/data/products";
import { getAssetUrl } from "@/utils/paths";
import { AUDIO_TYPE_OPTIONS, parsePlaybackHours } from "@/lib/audio-filters";
import { getProductVideoInfo } from "@/lib/content-security";
import { colorImages, colorIndexByName, productGallery } from "@/lib/product-media";
import { useCart } from "@/context/CartContext";
import { useProducts } from "@/context/ProductsContext";
import { productCommerce } from "@/lib/commerce";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import ProductImageViewer from "@/components/ProductImageViewer";
import { relatedProducts as findRelatedProducts } from "@/lib/catalog-discovery";
import { stockForColor } from "@/lib/variant-stock";
import { parseProductFaq } from "@/lib/product-faq";
import ShareProductButton from "@/components/ShareProductButton";
import CompareProductButton from "@/components/CompareProductButton";
import { useComparison } from "@/context/ComparisonContext";
import {
  Battery,
  ShieldCheck,
  Truck,
  MessageSquare,
  ShoppingBag,
  Volume2,
  Wifi,
  Zap,
  ChevronRight,
  ArrowLeft,
  ChevronLeft,
  Clock,
  Check,
  Heart,
  Play,
  Plus,
  Maximize2,
} from "lucide-react";

function getSpecIcon(label: string) {
  const l = label.toLowerCase();
  if (l.includes("batería") || l.includes("autonomía") || l.includes("estuche")) return Battery;
  if (l.includes("bluetooth") || l.includes("conectividad") || l.includes("inalámbrico") || l.includes("conexión")) return Wifi;
  if (l.includes("anc") || l.includes("cancelación") || l.includes("ruido") || l.includes("micrófono") || l.includes("sonido") || l.includes("audio")) return Volume2;
  if (l.includes("driver") || l.includes("diafragma") || l.includes("potencia") || l.includes("carga") || l.includes("watts")) return Zap;
  if (l.includes("resistencia") || l.includes("agua") || l.includes("polvo") || l.includes("ip") || l.includes("protección") || l.includes("garantía")) return ShieldCheck;
  if (l.includes("tiempo") || l.includes("latencia") || l.includes("duración") || l.includes("hora")) return Clock;
  return ShieldCheck;
}

export default function ProductDetailClient({ product: initialProduct }: { product: Product }) {
  const { addItem, whatsappNumber, toggleFavorite, isFavorite, isCartOpen, isFavoritesOpen } = useCart();
  const { isOpen: isComparisonOpen, selectedProducts } = useComparison();
  const { products } = useProducts();

  // Obtener siempre la versión más actualizada en vivo desde useProducts()
  const product = React.useMemo(() => {
    return (
      products.find((p) => p.id === initialProduct.id) || initialProduct
    );
  }, [products, initialProduct]);
  const commercial = productCommerce(product);

  const [quantity, setQuantity] = useState(1);
  const [selectedColorName, setSelectedColorName] = useState<string | null>(null);
  const [colorRequired, setColorRequired] = useState(false);
  const colorSelector = React.useRef<HTMLDivElement>(null);
  const purchaseActions = React.useRef<HTMLDivElement>(null);
  const specificationDetails = React.useRef<HTMLDetailsElement>(null);
  const [purchaseActionsVisible, setPurchaseActionsVisible] = useState(true);
  const [galleryColorName, setGalleryColorName] = useState<string | null>(null);
  const [requestedImageIndex, setSelectedImageIndex] = useState(0);
  const [imageSize, setImageSize] = useState<{ source: string; width: number; height: number } | null>(null);
  const [isVideoActive, setIsVideoActive] = useState(false);
  const [isImageViewerOpen, setIsImageViewerOpen] = useState(false);
  const isFav = isFavorite(product.id);
  const selectedStock = stockForColor(product, product.colors.some((color) => color.name === selectedColorName) ? selectedColorName : null);
  const isOutOfStock = selectedStock <= 0;
  const purchaseQuantity = isOutOfStock ? 0 : Math.min(quantity, selectedStock);
  const purchaseTotal = Math.round(product.price * purchaseQuantity * 100) / 100;
  const showMobilePurchase = !purchaseActionsVisible && !isImageViewerOpen && !isCartOpen && !isFavoritesOpen && !(isComparisonOpen && selectedProducts.length >= 2);

  React.useEffect(() => {
    const target = purchaseActions.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setPurchaseActionsVisible(entry.isIntersecting), { rootMargin: "0px 0px -76px 0px", threshold: 0 });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  // Consolidar especificaciones técnicas oficiales (customSpecs + specs estándar)
  const allSpecsList = React.useMemo(() => {
    const list: { label: string; value: string }[] = [];

    // 1. Agregar customSpecs si existen
    if (product.customSpecs && Array.isArray(product.customSpecs)) {
      product.customSpecs.forEach((s) => {
        if (s.label?.trim() && s.value?.trim()) {
          list.push({ label: s.label.trim(), value: s.value.trim() });
        }
      });
    }

    // 2. Si faltan campos de specs estándar, agregarlos:
    if (product.specs) {
      const addRecordedSpec = (label: string, value: string) => {
        const existing = list.find((spec) => spec.label.toLowerCase() === label.toLowerCase());
        if (!existing) list.push({ label, value });
      };
      const audioType = AUDIO_TYPE_OPTIONS.find((option) => option.value === product.specs.audioType);
      if (audioType) addRecordedSpec("Tipo de audífono", audioType.label);
      const playbackHours = parsePlaybackHours(product.specs.playbackHours);
      if (playbackHours !== undefined && !list.some(s => /autonom[ií]a|bater[ií]a/i.test(s.label) && !/estuche/i.test(s.label))) {
        addRecordedSpec("Autonomía por carga", `${playbackHours} horas (sin estuche)`);
      }
      if (product.specs.ancEnabled === "yes" || product.specs.ancEnabled === "no") {
        addRecordedSpec("Cancelación activa (ANC)", product.specs.ancEnabled === "yes" ? "Con ANC" : "Sin ANC");
      }
      if (product.specs.battery && !list.some((s) => s.label.toLowerCase().includes("batería") || s.label.toLowerCase().includes("autonomía"))) {
        list.push({ label: "Autonomía", value: product.specs.battery });
      }
      if (product.specs.anc && !list.some((s) => s.label.toLowerCase().includes("cancelación") || s.label.toLowerCase().includes("anc"))) {
        list.push({ label: "Cancelación de Ruido", value: product.specs.anc });
      }
      if (product.specs.driver && !list.some((s) => s.label.toLowerCase().includes("driver") || s.label.toLowerCase().includes("diafragma"))) {
        list.push({ label: "Driver Acústico", value: product.specs.driver });
      }
      if (product.specs.connectivity && !list.some((s) => s.label.toLowerCase().includes("conectividad") || s.label.toLowerCase().includes("bluetooth"))) {
        list.push({ label: "Conectividad", value: product.specs.connectivity });
      }
      if (product.specs.latency && !list.some((s) => s.label.toLowerCase().includes("latencia"))) {
        list.push({ label: "Latencia", value: product.specs.latency });
      }
      if (product.specs.weight && !list.some((s) => s.label.toLowerCase().includes("peso"))) {
        list.push({ label: "Peso", value: product.specs.weight });
      }
    }

    return list;
  }, [product]);

  const colors = React.useMemo(() => product.colors || [], [product.colors]);
  const selectedColorIndex = colorIndexByName(colors, selectedColorName);
  const galleryColorIndex = colorIndexByName(colors, galleryColorName);
  const fallbackImg = getAssetUrl("/placeholder-earbuds.svg");
  const currentColor = React.useMemo(() => {
    return (
      (selectedColorIndex !== null ? colors[selectedColorIndex] : undefined) ||
      colors[0] || {
        name: "Estándar",
        hex: "#18181b",
        image: product.images?.[0] || fallbackImg,
      }
    );
  }, [colors, selectedColorIndex, product.images, fallbackImg]);
  const videoInfo = React.useMemo(() => getProductVideoInfo(product.videoUrl), [product.videoUrl]);

  const galleryImages = React.useMemo(() => {
    return productGallery(product, galleryColorIndex, fallbackImg);
  }, [product, galleryColorIndex, fallbackImg]);

  const selectedImageIndex = Math.min(requestedImageIndex, galleryImages.length - 1);
  const activeImage = galleryImages[selectedImageIndex] || galleryImages[0];
  const currentImageSize = imageSize?.source === activeImage ? imageSize : null;

  const handleSelectColor = (index: number) => {
    setQuantity(1);
    setSelectedColorName(colors[index].name);
    setColorRequired(false);
    setGalleryColorName(colors[index].name);
    setIsVideoActive(false);
    setSelectedImageIndex(0);
  };

  const handleNextImage = () => {
    setIsVideoActive(false);
    setSelectedImageIndex((prev) => (Math.min(prev, galleryImages.length - 1) + 1) % galleryImages.length);
  };

  const handlePrevImage = () => {
    setIsVideoActive(false);
    setSelectedImageIndex((prev) => (Math.min(prev, galleryImages.length - 1) - 1 + galleryImages.length) % galleryImages.length);
  };

  const requireColorSelection = () => {
    if (colors.length && selectedColorIndex === null) {
      setColorRequired(true);
      colorSelector.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      colorSelector.current?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
      return false;
    }
    return true;
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    if (!requireColorSelection()) return;
    addItem(product, currentColor, purchaseQuantity);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    if (!requireColorSelection()) return;
    addItem(product, currentColor, purchaseQuantity);
  };

  const relatedProducts = findRelatedProducts(product, products);
  const questions = parseProductFaq(product);
  const hasOverview = Boolean(product.description || product.features.length);
  const specificationMidpoint = Math.ceil(allSpecsList.length / 2);
  const specificationColumns = [
    allSpecsList.slice(0, specificationMidpoint),
    allSpecsList.slice(specificationMidpoint),
  ].filter((column) => column.length > 0);

  const colorLabel = colors.length && selectedColorIndex === null ? "Elige un color" : currentColor.name;
  const waMessage = `Hola, PulsoTech. Me interesa ${product.name}${selectedColorIndex === null ? "" : ` en color ${currentColor.name}`}. ¿Podrían indicarme la disponibilidad y las condiciones de entrega?`;

  const hasDiscount =
    Boolean(product.originalPrice) && (product.originalPrice ?? 0) > product.price;
  const discountPct = hasDiscount
    ? Math.round(
        (((product.originalPrice as number) - product.price) /
          (product.originalPrice as number)) *
          100
      )
    : 0;
  const waHref = `https://wa.me/${(whatsappNumber || "").replace(/\D/g, "")}?text=${encodeURIComponent(
    isOutOfStock
      ? `¡Hola PulsoTech! Veo que el producto ${product.name} (ID: #${product.id}) está agotado en la web. ¿Cuándo volverán a tener unidades disponibles?`
      : waMessage
  )}`;
  const showDesktopStickyBar =
    !purchaseActionsVisible &&
    !isImageViewerOpen &&
    !isCartOpen &&
    !isFavoritesOpen;

  return (
    <div data-purchase-actions-visible={purchaseActionsVisible} className="store-product-page store-motion min-h-screen flex flex-col bg-white text-[#14161a]">
      <Navbar currentCategory={product.category} />

      {/* Sony-style Persistent Sticky Desktop Purchase Bar */}
      {showDesktopStickyBar && (
        <aside
          aria-label="Barra rápida de compra"
          className="hidden sm:block sticky top-16 sm:top-20 z-30 bg-[#111216]/95 backdrop-blur-md text-white border-b border-white/10"
        >
          <div className="max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-16 xl:px-24 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={getAssetUrl(activeImage)}
                alt=""
                className="w-9 h-9 rounded-lg bg-white p-1 object-contain shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-extrabold truncate">{product.name}</p>
                <p className="text-[11px] text-white/55 truncate">
                  {colors.length > 0 ? `Color: ${selectedColorIndex !== null ? currentColor.name : colors.length === 1 ? colors[0].name : colorLabel}` : product.brand}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <span className="text-base font-black tabular-nums">
                {STORE_SETTINGS.currencySymbol}
                {product.price.toFixed(2)}
              </span>
              {isOutOfStock ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 px-4 rounded-lg bg-white hover:bg-neutral-200 text-[#111216] text-xs font-extrabold uppercase tracking-wider inline-flex items-center transition-colors"
                >
                  Consultar
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="h-9 px-4 rounded-lg bg-white hover:bg-neutral-200 text-[#111216] text-xs font-extrabold uppercase tracking-wider cursor-pointer transition-colors"
                >
                  Añadir
                </button>
              )}
            </div>
          </div>
        </aside>
      )}

      <main className="flex-1 max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-16 xl:px-24 py-5 md:py-8 w-full pb-10 sm:pb-14">
        <nav aria-label="Ruta del producto" className="flex items-center gap-2 text-xs text-neutral-500 mb-4 sm:mb-6 font-medium overflow-hidden whitespace-nowrap py-1.5">
          <Link
            href="/"
            className="hover:text-neutral-950 transition-colors flex items-center gap-1.5 shrink-0"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 text-neutral-600" />
            <span>Inicio</span>
          </Link>
          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-neutral-400 shrink-0" />
          <Link
            href="/#catalogo"
            className="hover:text-neutral-950 transition-colors shrink-0"
          >
            Catálogo
          </Link>
          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-neutral-400 shrink-0" />
          <span className="text-neutral-950 font-bold truncate min-w-0 max-w-xs sm:max-w-md sm:shrink-0">
            {product.name}
          </span>
        </nav>

        <div className="store-product-summary grid grid-cols-1 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] md:grid-rows-[max-content_1fr] gap-6 sm:gap-8 lg:gap-x-12 lg:gap-y-6 items-start">
          {/* Gallery first on mobile; left column on desktop/tablet. */}
          <div className="store-product-gallery min-w-0 grid gap-3 lg:grid-cols-[64px_minmax(0,1fr)] lg:gap-4 md:col-start-1 md:row-start-1">
            {/* Main Stage Frame (Image or Video) */}
            <div className="store-product-stage store-pro-stage relative w-full min-h-[260px] aspect-[6/5] sm:aspect-[var(--photo-ratio)] sm:max-h-[var(--photo-height)] rounded-3xl border border-black/6 flex items-center justify-center overflow-hidden lg:col-start-2 lg:row-start-1"
              style={{ "--photo-ratio": !isVideoActive && currentImageSize ? `${currentImageSize.width} / ${currentImageSize.height}` : "1", "--photo-height": !isVideoActive && currentImageSize ? `${Math.min(currentImageSize.height + 32, 560)}px` : "560px" } as React.CSSProperties}>
              {isVideoActive && videoInfo ? (
                <div className="relative w-full h-full flex items-center justify-center bg-black rounded-xl sm:rounded-2xl overflow-hidden">
                  {videoInfo.isYouTube ? (
                    <iframe
                      src={videoInfo.embedUrl}
                      title={`Video oficial ${product.name}`}
                      className="w-full h-full border-0 aspect-square"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                    />
                  ) : (
                    <video
                      src={videoInfo.embedUrl}
                      controls
                      autoPlay
                      className="w-full h-full object-contain"
                    />
                  )}
                </div>
              ) : (
                <button type="button" onClick={() => setIsImageViewerOpen(true)} aria-label={`Ampliar fotos de ${product.name}`} className="absolute inset-0 flex items-center justify-center p-4 cursor-zoom-in">
                  <img key={activeImage} src={getAssetUrl(activeImage)} alt={product.name}
                    decoding="async" fetchPriority="high"
                    onLoad={(event) => { const image = event.currentTarget; setImageSize({ source: activeImage, width: image.naturalWidth, height: image.naturalHeight }); }}
                    className="block w-auto h-auto max-w-full max-h-full object-contain mix-blend-multiply" />
                </button>
              )}

              {/* Prev/Next arrows if multiple images and not in video mode */}
              {!isVideoActive && galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    aria-label="Foto anterior"
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-neutral-800 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextImage}
                    aria-label="Siguiente foto"
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-neutral-800 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              {/* Image counter or Video indicator */}
              {!isVideoActive && <button type="button" onClick={() => setIsImageViewerOpen(true)} aria-label="Ver fotos a pantalla completa" className="absolute bottom-3 left-3 w-11 h-11 rounded-full bg-white/95 border border-neutral-200 flex items-center justify-center hover:bg-neutral-50"><Maximize2 aria-hidden="true" className="w-4 h-4" /></button>}
              {isVideoActive ? (
                <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 px-2.5 py-1 rounded-lg bg-red-600 text-white text-[10px] font-bold shadow-sm flex items-center gap-1">
                  <Play className="w-3 h-3 fill-white" />
                  <span>Video Oficial</span>
                </div>
              ) : galleryImages.length > 1 ? (
                <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 px-2.5 py-1 rounded-lg bg-neutral-900/80 text-white text-[10px] font-semibold backdrop-blur-xs">
                  {selectedImageIndex + 1} / {galleryImages.length}
                </div>
              ) : null}
            </div>

            {/* Gallery Thumbnails (Photos & Video) */}
            {(galleryImages.length > 0 || !!videoInfo) && (
              <div className="store-product-thumbnails flex items-center gap-2 overflow-x-auto p-0.5 lg:flex-col lg:justify-start lg:overflow-x-hidden lg:overflow-y-auto lg:max-h-[560px] lg:col-start-1 lg:row-start-1">
              {videoInfo && (
                <button
                  type="button"
                  onClick={() => setIsVideoActive(true)}
                  className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-md overflow-hidden border p-1 bg-neutral-950 text-white transition-all cursor-pointer shrink-0 flex flex-col items-center justify-center gap-1 ${
                    isVideoActive
                      ? "border-red-600 ring-2 ring-red-600/30 shadow-xs"
                      : "border-neutral-700 opacity-80 hover:opacity-100"
                  }`}
                  title="Reproducir Video Oficial"
                >
                  <div className="w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center shadow-xs">
                    <Play className="w-3 h-3 fill-white ml-0.5" />
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-wider">Video</span>
                </button>
              )}

              {galleryImages.map((img, idx) => {
                const isSelected = !isVideoActive && selectedImageIndex === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Ver foto ${idx + 1} de ${galleryColorIndex === null ? "producto" : currentColor.name}`}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setIsVideoActive(false);
                      setSelectedImageIndex(idx);
                    }}
                    className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-md overflow-hidden border bg-white transition-colors cursor-pointer shrink-0 ${
                      isSelected
                        ? "border-neutral-950 ring-1 ring-neutral-950"
                        : "border-neutral-200 hover:border-neutral-500"
                    }`}
                  >
                      {img?.startsWith("data:") ||
                      img?.startsWith("blob:") ||
                      img?.startsWith("http") ? (
                        <img
                          src={getAssetUrl(img)}
                          alt={`${product.name} foto ${idx + 1}`}
                          className="w-full h-full object-contain p-0.5"
                        />
                      ) : (
                        <Image
                          src={getAssetUrl(img)}
                          alt={`${product.name} foto ${idx + 1}`}
                          fill
                          className="object-contain p-1"
                        />
                      )}
                    </button>
                  );
                })}
                {!!product.images?.length && galleryColorIndex !== null && <button type="button" onClick={() => { setGalleryColorName(null); setSelectedImageIndex(0); setIsVideoActive(false); }} className="min-h-11 shrink-0 px-1 text-xs lg:text-[11px] whitespace-nowrap text-neutral-500 underline underline-offset-4 hover:text-black cursor-pointer">Ver todas</button>}
              </div>
            )}
          </div>

          {/* Right Column: Elevated Sticky Buy-Box & Commercial Details */}
          <div className="store-product-information min-w-0 flex flex-col gap-5 sm:gap-6 md:col-start-2 md:row-start-1 md:row-span-2 md:sticky md:top-24 rounded-3xl bg-white border border-black/10 p-5 sm:p-7 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.14)]">
            {/* Header: Brand, Status & Title */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-2">
                <div className="flex items-center gap-3">
                  <p className="text-xs font-bold text-[#6e7278] tracking-widest uppercase">
                    {product.brand}
                  </p>
                  <span className="text-xs font-semibold text-[#55585f]">
                    · {isOutOfStock ? "Sin stock" : "Disponible"}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-[28px] xl:text-[30px] font-extrabold text-[#14161a] tracking-[-0.03em] leading-tight">
                  {product.name}
                </h1>

                {product.subtitle && <p className="text-xs sm:text-sm text-[#60646c] leading-relaxed">
                  {product.subtitle}
                </p>}
              </div>
              <button type="button" onClick={() => toggleFavorite(product.id)} aria-label={isFav ? "Quitar de favoritos" : "Guardar en favoritos"} aria-pressed={isFav} title={isFav ? "Quitar de favoritos" : "Añadir a favoritos"} className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 hover:bg-black/5 transition-colors cursor-pointer ${isFav ? "text-[#b91c1c]" : "text-neutral-500 hover:text-[#14161a]"}`}>
                <Heart className={`w-5 h-5 ${isFav ? "fill-current" : ""}`} />
              </button>
            </div>

            {colors.length > 0 && (
              <div ref={colorSelector} className="store-product-colors space-y-2.5">
                <div className="text-xs font-bold text-[#4b4e54]">
                  Color: <span className="text-[#14161a]">{selectedColorIndex !== null ? currentColor.name : colors.length === 1 ? colors[0].name : "Elige un color"}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {colors.map((color, index) => {
                    const isSelected = selectedColorIndex === index || (colors.length === 1 && selectedColorIndex === null);
                    const preview = colorImages(color)[0];
                    const emptyColor = stockForColor(product, color.name) === 0;
                    return (
                      <button key={color.name + index} type="button" onClick={() => handleSelectColor(index)} aria-label={`Color ${color.name}`} aria-pressed={isSelected} title={emptyColor ? `${color.name}: agotado` : color.name}
                        className={`relative h-12 sm:h-14 px-2.5 rounded-xl border transition-all duration-150 cursor-pointer flex items-center gap-2 ${isSelected ? "border-2 border-[#18191d] bg-[#f5f6f8]" : "border-black/15 bg-white hover:border-black/40"}`}>
                        {preview ? <img src={getAssetUrl(preview)} alt="" className={`w-9 h-9 object-contain mix-blend-multiply ${emptyColor ? "opacity-55" : ""}`} /> : <span aria-hidden="true" className="w-5 h-5 rounded-full border border-neutral-300" style={{ backgroundColor: color.hex }} />}
                        <span className="text-xs font-bold text-[#14161a] pr-1">{color.name}</span>
                      </button>
                    );
                  })}
                </div>
                {colorRequired && <p role="alert" className="text-xs font-medium text-red-700">Elige un color para añadir el producto a la bolsa.</p>}
              </div>
            )}

            <div ref={purchaseActions} className="store-product-purchase space-y-4 pt-3 border-t border-black/8">
              <div className="store-product-price flex flex-wrap items-baseline gap-3">
                <span className="text-3xl font-black tracking-tight text-[#14161a] tabular-nums">{STORE_SETTINGS.currencySymbol}{product.price.toFixed(2)}</span>
                {hasDiscount && <span className="text-sm text-neutral-400 line-through tabular-nums">{STORE_SETTINGS.currencySymbol}{(product.originalPrice as number).toFixed(2)}</span>}
                {hasDiscount && discountPct > 0 && <span className="px-2 py-0.5 rounded bg-[#b91c1c] text-white text-xs font-bold tabular-nums">-{discountPct}%</span>}
              </div>
              {purchaseQuantity > 1 && <p aria-live="polite" aria-atomic="true" className="text-sm text-neutral-600 tabular-nums">{purchaseQuantity} unidades · <span className="font-semibold text-neutral-950">Total {STORE_SETTINGS.currencySymbol}{purchaseTotal.toFixed(2)}</span></p>}
              <div className="space-y-2.5">
                {isOutOfStock ? (
                  <>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="store-btn-sheen w-full min-h-12 px-4 rounded-xl bg-[#18191d] hover:bg-black text-white text-xs font-bold uppercase tracking-[0.12em] flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageSquare className="w-4 h-4 shrink-0" />
                      <span>Consultar disponibilidad por WhatsApp</span>
                    </a>
                    <p className="text-xs text-center text-[#6e7278]">Sin stock por ahora · Te avisamos al llegar reposición.</p>
                  </>
                ) : (
                  <>
                    <div className="flex gap-2.5">
                      <div role="group" aria-label="Cantidad" className="flex shrink-0 items-center border border-black/15 rounded-xl bg-[#f8f9fa]">
                        <button type="button" onClick={() => setQuantity(Math.max(1, purchaseQuantity - 1))} disabled={purchaseQuantity <= 1} aria-label="Reducir cantidad" className="w-11 min-h-12 text-neutral-700 hover:text-black cursor-pointer disabled:opacity-40">−</button>
                        <span className="w-8 text-center text-sm font-bold tabular-nums">{purchaseQuantity}</span>
                        <button type="button" onClick={() => setQuantity(Math.min(selectedStock, purchaseQuantity + 1))} disabled={purchaseQuantity >= selectedStock} aria-label="Aumentar cantidad" className="w-11 min-h-12 text-neutral-700 hover:text-black cursor-pointer disabled:opacity-40">+</button>
                      </div>
                      <button type="button" onClick={handleAddToCart} className="store-btn-sheen flex-1 min-w-0 min-h-12 px-3 sm:px-5 rounded-xl bg-[#18191d] hover:bg-black text-white text-xs font-bold uppercase tracking-[0.12em] flex items-center justify-center gap-2 transition-colors cursor-pointer">
                        <ShoppingBag className="hidden min-[360px]:block w-4 h-4 shrink-0" />Añadir a la bolsa
                      </button>
                    </div>
                    <button type="button" onClick={handleBuyNow} className="w-full min-h-12 rounded-xl border border-[#18191d] text-[#14161a] hover:bg-[#f5f6f8] text-xs font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer">Comprar ahora</button>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-10 inline-flex items-center gap-2 text-xs font-bold text-[#4b4e54] hover:text-[#14161a] transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Consultar por WhatsApp</span>
                    </a>
                  </>
                )}
              </div>

              {/* Clean Neutral Payment Pills */}
              <div className="pt-3 border-t border-black/8 flex flex-wrap gap-1.5">
                <span className="px-2.5 py-1 rounded-md bg-[#f3f4f6] text-[#374151] text-[11px] font-semibold">Yape</span>
                <span className="px-2.5 py-1 rounded-md bg-[#f3f4f6] text-[#374151] text-[11px] font-semibold">Plin</span>
                <span className="px-2.5 py-1 rounded-md bg-[#f3f4f6] text-[#374151] text-[11px] font-semibold">Transferencia</span>
                <span className="px-2.5 py-1 rounded-md bg-[#f3f4f6] text-[#374151] text-[11px] font-semibold">Contraentrega</span>
              </div>
            </div>
            {allSpecsList.length > 0 && <div className="border-t border-black/8 pt-4">
              <dl className="grid grid-cols-2 gap-2.5">
                {allSpecsList.slice(0, 4).map((spec) => {
                  const SpecIcon = getSpecIcon(spec.label);
                  return (
                    <div key={spec.label} className="min-w-0 rounded-2xl bg-[#f6f6f8] border border-black/6 p-3">
                      <dt className="flex items-center gap-1.5 text-[11px] text-[#6e7278] leading-4 truncate">
                        <SpecIcon aria-hidden="true" className="w-3.5 h-3.5 shrink-0 text-[#4b4e54]" />
                        <span className="truncate">{spec.label}</span>
                      </dt>
                      <dd className="text-xs font-extrabold text-[#14161a] leading-5 mt-1 truncate">{spec.value}</dd>
                    </div>
                  );
                })}
              </dl>
              <a href="#especificaciones" onClick={() => { if (specificationDetails.current) specificationDetails.current.open = true; }} className="inline-flex items-center min-h-10 text-xs font-semibold text-[#55585f] underline underline-offset-4 hover:text-black mt-1">Ver especificaciones completas</a>
            </div>}
            <div className="border-y border-neutral-200 divide-y divide-neutral-200 text-sm text-neutral-700">
              {commercial.included && <details className="py-3"><summary className="cursor-pointer min-h-9 flex items-center font-medium">Contenido de la caja</summary><p className="pt-2 text-sm leading-6 whitespace-pre-line">{commercial.included}</p></details>}
              {commercial.warranty && <details className="py-3"><summary className="cursor-pointer min-h-9 flex items-center font-medium">Garantía del producto</summary><p className="pt-2 text-sm leading-6 whitespace-pre-line">{commercial.warranty}</p></details>}
              {commercial.delivery && <p className="py-3 text-sm leading-6 whitespace-pre-line">{commercial.delivery}</p>}
              <Link href="/garantia-y-entregas/" className="min-h-12 flex items-center gap-3 hover:text-neutral-950"><Truck className="w-5 h-5 text-neutral-600" /><span className="flex-1">Entregas</span><ChevronRight className="w-4 h-4 text-neutral-400" /></Link>
              <Link href="/garantia-y-entregas/" className="min-h-12 flex items-center gap-3 hover:text-neutral-950"><ShieldCheck className="w-5 h-5 text-neutral-600" /><span className="flex-1">Garantía</span><ChevronRight className="w-4 h-4 text-neutral-400" /></Link>
            </div>
            <div className="flex flex-wrap items-start gap-x-5 gap-y-2 -mt-3">
              <ShareProductButton key={product.id} product={product} compact />
              <CompareProductButton product={product} compact />
            </div>
          </div>

          {hasOverview && <section aria-label="Descripción del producto" className="store-product-details min-w-0 border-t border-neutral-300 md:col-start-1 md:row-start-2 lg:ml-20">
            <details open className="group border-b border-neutral-200">
              <summary className="min-h-16 sm:min-h-20 lg:min-h-16 flex items-center justify-between gap-4 list-none [&::-webkit-details-marker]:hidden cursor-pointer"><h2 className="text-lg sm:text-xl font-semibold text-neutral-950">Descripción</h2><Plus aria-hidden="true" className="w-5 h-5 text-neutral-500 transition-transform group-open:rotate-45" /></summary>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-6 md:gap-12 lg:gap-4 pb-6 sm:pb-8 text-sm leading-7 text-neutral-600">
                {product.description && <p>{product.description}</p>}
                {product.features.length > 0 && <ul className="space-y-2">{product.features.map((feature, index) => <li key={index} className="flex items-start gap-2.5"><Check aria-hidden="true" className="w-4 h-4 mt-1.5 shrink-0 text-neutral-900" /><span>{feature}</span></li>)}</ul>}
              </div>
            </details>
          </section>}
        </div>

        {allSpecsList.length > 0 && <details ref={specificationDetails} id="especificaciones" open className="store-product-specs group mt-6 sm:mt-8 border-y border-neutral-200 scroll-mt-20">
          <summary className="min-h-16 sm:min-h-20 flex items-center justify-between gap-4 list-none [&::-webkit-details-marker]:hidden cursor-pointer">
            <h2 className="text-lg sm:text-xl font-semibold text-neutral-950">Especificaciones</h2>
            <Plus aria-hidden="true" className="w-5 h-5 text-neutral-500 transition-transform group-open:rotate-45" />
          </summary>
          <div className="grid grid-cols-1 md:grid-cols-2 md:gap-x-8 lg:gap-x-12 pb-6 sm:pb-8">
            {specificationColumns.map((column, columnIndex) => <dl key={columnIndex} className="min-w-0">
              {column.map((spec, index) => <div key={spec.label + index} className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-4 px-3 sm:px-4 py-3 text-sm even:bg-neutral-50 border-b border-neutral-100">
                <dt className="text-neutral-500 leading-6 break-words">{spec.label}</dt>
                <dd className="font-medium text-neutral-950 leading-6 break-words">{spec.value}</dd>
              </div>)}
            </dl>)}
          </div>
        </details>}

        {/* Related Products Section */}
        {questions.length > 0 && <section aria-labelledby="product-questions" className="mt-8 sm:mt-12 border-t border-neutral-200">
          <h2 id="product-questions" className="py-5 text-lg font-semibold">Preguntas sobre este producto</h2>
          <div className="divide-y divide-neutral-200 border-b border-neutral-200">
            {questions.map((row, index) => <details key={index} className="group py-1"><summary className="min-h-12 py-3 flex justify-between items-center gap-4 list-none [&::-webkit-details-marker]:hidden cursor-pointer text-sm font-medium">{row.question}<Plus className="w-4 h-4 shrink-0 text-neutral-500 group-open:rotate-45" /></summary><p className="text-sm text-neutral-600 whitespace-pre-line leading-7 pb-4 max-w-3xl">{row.answer}</p></details>)}
          </div>
        </section>}
        {relatedProducts.length > 0 && (
          <div className="mt-20 pt-12 border-t border-neutral-200">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-950 tracking-tight">
                  Otros modelos disponibles
                </h2>
                <p className="text-xs text-neutral-500">
                  Explora opciones de la misma categoría.
                </p>
              </div>
              <Link
                href="/#catalogo"
                className="text-xs font-bold text-neutral-900 hover:text-neutral-700 flex items-center gap-1"
              >
                <span>Ver todo el catálogo</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* La barra comparte el color, la cantidad y el inventario de la ficha. */}
      {showMobilePurchase && <aside aria-label="Compra rápida del producto" className="store-motion store-mobile-purchase sm:hidden fixed bottom-0 left-0 right-0 z-40 min-h-[calc(72px+env(safe-area-inset-bottom))] bg-white border-t border-neutral-200 shadow-[0_-4px_20px_rgba(0,0,0,0.04)] pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] px-4 flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p aria-live="polite" aria-atomic="true" className="text-xl font-extrabold text-neutral-950 tracking-tight leading-none tabular-nums"><span className="sr-only">Total: </span>{STORE_SETTINGS.currencySymbol}{purchaseTotal.toFixed(2)}</p>
          <div className="flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full border border-neutral-300 inline-block shrink-0 mt-1.5"
              style={{ backgroundColor: selectedColorIndex === null && colors.length ? "transparent" : currentColor.hex }}
            />
            <span className="text-[11px] text-neutral-500 truncate mt-1.5">
              {isOutOfStock ? "Agotado" : `${colorLabel} · ${purchaseQuantity} ${purchaseQuantity === 1 ? "ud." : "uds."}`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className="min-h-12 min-w-12 flex items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-900 hover:bg-neutral-50 active:scale-95 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            title="Añadir a la bolsa"
            aria-label="Añadir a la bolsa"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleBuyNow}
            disabled={isOutOfStock}
            className="min-h-12 px-4 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white font-bold text-xs active:scale-95 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isOutOfStock ? "Agotado" : "Comprar"}
          </button>
        </div>
      </aside>}

      <Footer />
      {isImageViewerOpen && <ProductImageViewer images={galleryImages} index={selectedImageIndex} title={product.name} onIndexChange={setSelectedImageIndex} onClose={() => setIsImageViewerOpen(false)} />}
    </div>
  );
}
