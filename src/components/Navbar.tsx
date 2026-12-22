"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import {
  ShoppingBag,
  Heart,
  Search,
  X,
  Home,
  LayoutGrid,
  Headphones,
  Layers,
  ShieldCheck,
  PackageSearch,
  ChevronRight,
} from "lucide-react";
import { STORE_SETTINGS } from "@/data/products";
import Logo from "./Logo";
import SocialIcon from "./SocialIcon";
import { isAudioCategory } from "@/lib/categories";

interface NavbarProps {
  currentCategory?: string;
  isTransparent?: boolean;
}

export default function Navbar({
  currentCategory,
  isTransparent = false,
}: NavbarProps = {}) {
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";
  const overlaysHero = isTransparent && isHome;
  const { itemsCount, subtotal, setIsCartOpen, favoritesCount } = useCart();

  const [isScrolled, setIsScrolled] = React.useState(false);
  const [isDarkHero, setIsDarkHero] = React.useState(overlaysHero);
  const [isCatalogVisible, setIsCatalogVisible] = React.useState(false);
  const [isCategoriesVisible, setIsCategoriesVisible] = React.useState(false);
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const headerRef = React.useRef<HTMLElement>(null);
  const menuButtonRef = React.useRef<HTMLButtonElement>(null);

  const isStartActive = isHome && !isCatalogVisible && !isCategoriesVisible;
  const isCategoriesActive = isHome && isCategoriesVisible && !isCatalogVisible;
  const isCatalogActive =
    (isHome && isCatalogVisible) ||
    pathname.startsWith("/catalogo") ||
    pathname.startsWith("/producto");
  const isAudioActive = !isHome && isAudioCategory(currentCategory || "");

  const closeMenu = () => {
    setIsMenuOpen(false);
    menuButtonRef.current?.focus();
  };

  React.useEffect(() => {
    if (!isMenuOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const handleOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleKey);
    document.addEventListener("pointerdown", handleOutsideClick);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [isMenuOpen]);

  React.useEffect(() => {
    const syncHeroTheme = () => {
      if (document.documentElement.dataset.heroDark === "false") {
        setIsDarkHero(false);
      } else {
        setIsDarkHero(overlaysHero);
      }
    };
    syncHeroTheme();
    const observer = new MutationObserver(syncHeroTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-hero-dark"],
    });
    return () => observer.disconnect();
  }, [overlaysHero]);

  React.useEffect(() => {
    let ticking = false;
    let animationFrame = 0;

    const updateState = () => {
      setIsScrolled(window.scrollY > 24);
      const catalog = document.getElementById("catalogo");
      const categories = document.getElementById("categorias");
      setIsCatalogVisible(Boolean(catalog && catalog.getBoundingClientRect().top <= 120));
      setIsCategoriesVisible(Boolean(categories && categories.getBoundingClientRect().top <= 140));
    };

    const initFrame = window.requestAnimationFrame(updateState);
    const handleScroll = () => {
      if (!ticking) {
        animationFrame = window.requestAnimationFrame(() => {
          updateState();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.cancelAnimationFrame(animationFrame);
      window.cancelAnimationFrame(initFrame);
    };
  }, [pathname]);

  const handleSearchClick = () => {
    setIsMenuOpen(false);
    const input = document.querySelector<HTMLInputElement>('input[aria-label="Buscar productos"]');
    if (input) {
      input.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(() => input.focus(), 350);
    } else {
      router.push("/#catalogo");
    }
  };

  const invertedOverHero = overlaysHero && !isScrolled && !isMenuOpen && isDarkHero;

  const desktopLinks = [
    { label: "Tienda", href: "/#catalogo", active: isCatalogActive || isStartActive },
    { label: "Categorías", href: "/#categorias", active: isCategoriesActive },
    { label: "Garantía", href: "/garantia-y-entregas/", active: pathname.startsWith("/garantia-y-entregas") },
    { label: "Consultar pedido", href: "/pedido/", active: pathname.startsWith("/pedido") },
  ];

  const menuLinks = [
    { label: "Inicio", href: "/#inicio", icon: Home, active: isStartActive },
    { label: "Categorías", href: "/#categorias", icon: Layers, active: isCategoriesActive },
    { label: "Catálogo completo", href: "/#catalogo", icon: LayoutGrid, active: isCatalogActive && !isAudioActive },
    { label: "Audífonos", href: "/catalogo/?categoria=aud%C3%ADfonos#seccion-categoria", icon: Headphones, active: isAudioActive },
    { label: "Consultar mi pedido", href: "/pedido/", icon: PackageSearch, active: pathname.startsWith("/pedido") },
    { label: "Garantía y entregas", href: "/garantia-y-entregas/", icon: ShieldCheck, active: pathname.startsWith("/garantia-y-entregas") },
  ];

  return (
    <header
      ref={headerRef}
      onBlur={(event) => {
        if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) {
          setIsMenuOpen(false);
        }
      }}
      className={`store-motion w-full transition-[background-color,border-color,box-shadow,color] duration-250 z-50 ${
        overlaysHero
          ? `fixed top-0 left-0 right-0 ${
              isScrolled || isMenuOpen
                ? "bg-white text-[#14161a] border-b border-[#e7eaef] shadow-[0_2px_14px_rgba(15,23,42,0.05)]"
                : invertedOverHero
                ? "bg-transparent text-white border-b border-transparent"
                : "bg-transparent text-[#14161a] border-b border-transparent"
            }`
          : "sticky top-0 bg-white text-[#14161a] border-b border-[#e7eaef]"
      }`}
    >
      <div
        className={`relative w-full max-w-[1440px] mx-auto px-3.5 sm:px-8 md:px-12 lg:px-16 xl:px-20 flex items-center justify-between gap-2 md:gap-4 transition-[height] duration-250 ${
          overlaysHero && !isScrolled ? "h-12 sm:h-14 md:h-[82px]" : "h-12 sm:h-14 md:h-16"
        }`}
      >
        {/* Left: Mobile Menu Toggle + Desktop Logo & Nav */}
        <div className="flex items-center gap-3 md:gap-10 min-w-0">
          <button
            ref={menuButtonRef}
            type="button"
            aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú de navegación"}
            aria-expanded={isMenuOpen}
            aria-controls="store-mobile-navigation"
            onClick={() => setIsMenuOpen((previous) => !previous)}
            className={`store-menu-toggle md:hidden -ml-1.5 h-10 w-10 inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
              invertedOverHero ? "text-white hover:bg-white/10" : "text-[#14161a] hover:bg-black/5"
            }`}
          >
            {isMenuOpen ? (
              <X aria-hidden="true" className="w-5 h-5" strokeWidth={1.75} />
            ) : (
              <svg
                aria-hidden="true"
                className="w-[20px] h-[14px]"
                viewBox="0 0 22 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <line x1="1" y1="2.5" x2="16" y2="2.5" />
                <line x1="1" y1="8" x2="21" y2="8" />
                <line x1="1" y1="13.5" x2="12" y2="13.5" />
              </svg>
            )}
          </button>

          <div className="md:static absolute left-1/2 -translate-x-1/2 md:translate-x-0">
            <Logo
              size="sm"
              inverted={invertedOverHero}
              onClick={() => setIsMenuOpen(false)}
            />
          </div>

          <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-7">
            {desktopLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={`relative py-1 text-[13.5px] transition-colors ${
                  invertedOverHero
                    ? item.active
                      ? "font-semibold text-white"
                      : "font-medium text-white/75 hover:text-white"
                    : item.active
                    ? "font-semibold text-[#14161a]"
                    : "font-medium text-[#3a404c] hover:text-[#14161a]"
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] transition-opacity duration-200 ${
                    invertedOverHero ? "bg-white" : "bg-[#14161a]"
                  } ${item.active ? "opacity-100" : "opacity-0"}`}
                />
              </Link>
            ))}
          </nav>
        </div>

        {/* Right: Clean Utility Cluster (Search + Favorites + Bag with Subtotal) */}
        <div className="flex items-center gap-0.5 sm:gap-2 md:gap-3.5 shrink-0">
          <button
            type="button"
            onClick={handleSearchClick}
            aria-label="Buscar productos"
            title="Buscar"
            className={`hidden sm:inline-flex min-h-9 min-w-9 items-center justify-center rounded-full transition-colors cursor-pointer ${
              invertedOverHero
                ? "text-white/90 hover:text-white hover:bg-white/10"
                : "text-[#14161a] hover:bg-black/5"
            }`}
          >
            <Search strokeWidth={1.7} className="w-[18px] h-[18px]" />
          </button>

          <Link
            href="/favoritos/"
            onClick={() => setIsMenuOpen(false)}
            aria-current={pathname.startsWith("/favoritos") ? "page" : undefined}
            aria-label="Ver favoritos guardados"
            title="Mis Favoritos"
            className={`relative min-h-10 min-w-10 sm:min-h-9 sm:min-w-9 inline-flex items-center justify-center rounded-full transition-colors cursor-pointer ${
              invertedOverHero
                ? "text-white/90 hover:text-white hover:bg-white/10"
                : "text-[#14161a] hover:bg-black/5"
            }`}
          >
            <Heart
              strokeWidth={1.7}
              className={`w-[18px] h-[18px] transition-transform duration-200 ${
                favoritesCount > 0
                  ? invertedOverHero
                    ? "fill-white text-white"
                    : "fill-[#14161a] text-[#14161a]"
                  : ""
              }`}
            />
            <span
              key={favoritesCount}
              className={`store-feedback absolute top-1 right-0.5 sm:top-0 sm:-right-0.5 inline-flex items-center justify-center text-[10px] font-bold px-1 rounded-full min-w-4 h-4 tabular-nums ${
                invertedOverHero
                  ? "bg-white text-[#14161a]"
                  : "bg-[#14161a] text-white"
              }`}
            >
              {favoritesCount}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => {
              setIsMenuOpen(false);
              setIsCartOpen(true);
            }}
            aria-label="Abrir bolsa de compra"
            title="Mi Bolsa"
            className={`relative min-h-10 px-2 sm:px-2.5 inline-flex items-center gap-2 rounded-full transition-colors cursor-pointer ${
              invertedOverHero
                ? "text-white hover:bg-white/10"
                : "text-[#14161a] hover:bg-black/5"
            }`}
          >
            <span className="relative inline-flex items-center justify-center">
              <ShoppingBag strokeWidth={1.7} className="w-[18px] h-[18px]" />
              <span
                key={itemsCount}
                className={`store-feedback absolute -top-2 -right-2 inline-flex items-center justify-center text-[10px] font-bold px-1 rounded-full min-w-4 h-4 tabular-nums ${
                  invertedOverHero
                    ? "bg-white text-[#14161a]"
                    : "bg-[#14161a] text-white"
                }`}
              >
                {itemsCount}
              </span>
            </span>
            <span className="hidden sm:inline text-[13px] font-semibold tabular-nums ml-1">
              {STORE_SETTINGS.currencySymbol}
              {subtotal.toFixed(2)}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <nav
        id="store-mobile-navigation"
        aria-label="Menú de navegación"
        hidden={!isMenuOpen}
        className="md:hidden absolute top-[calc(100%+6px)] inset-x-4 max-h-[calc(100dvh-88px)] overflow-y-auto overscroll-contain rounded-2xl border border-[#e7eaef] bg-white text-[#14161a] shadow-[0_24px_60px_rgba(15,23,42,0.16)] p-3"
      >
        <p className="px-3 pt-1 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8a909c]">
          Navegación
        </p>
        <div className="space-y-0.5">
          {menuLinks.map(({ label, href, icon: Icon, active }) => (
            <Link
              key={label}
              href={href}
              onClick={closeMenu}
              aria-current={active ? "location" : undefined}
              className={`flex items-center gap-3 min-h-11 rounded-xl px-3 py-2 text-[13px] transition-colors ${
                active
                  ? "bg-[#f5f6f8] text-[#14161a] font-semibold"
                  : "text-[#3a404c] hover:bg-[#f5f6f8] hover:text-[#14161a] font-medium"
              }`}
            >
              <Icon aria-hidden="true" strokeWidth={1.75} className="h-4 w-4 shrink-0 text-[#5b616d]" />
              <span className="flex-1">{label}</span>
              <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 text-[#8a909c]" />
            </Link>
          ))}
        </div>

        <div className="mt-3 border-t border-[#e7eaef] pt-3 grid grid-cols-3 gap-2 text-[11px] font-semibold text-[#3a404c]">
          {(["facebook", "tiktok", "instagram"] as const).map((network) => (
            <a
              key={network}
              href={STORE_SETTINGS.social[network]}
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeMenu}
              className="flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-[#e7eaef] hover:bg-[#f5f6f8]"
            >
              <SocialIcon network={network} className="h-3.5 w-3.5 shrink-0" />
              {network === "instagram" ? "Instagram" : network === "tiktok" ? "TikTok" : "Facebook"}
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
}
