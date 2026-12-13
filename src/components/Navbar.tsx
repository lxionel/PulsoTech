"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";
import {
  ShoppingBag,
  Heart,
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
  const isHome = pathname === "/";
  const overlaysHero = isTransparent && isHome;
  const {
    itemsCount,
    setIsCartOpen,
    favoritesCount,
  } = useCart();

  const [isScrolled, setIsScrolled] = React.useState(false);
  const [isVisible, setIsVisible] = React.useState(true);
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
  const lastScrollY = React.useRef(0);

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
    let ticking = false;
    let animationFrame = 0;

    const updateActiveSection = () => {
      const catalog = document.getElementById("catalogo");
      const categories = document.getElementById("categorias");
      setIsCatalogVisible(Boolean(catalog && catalog.getBoundingClientRect().top <= 110));
      setIsCategoriesVisible(Boolean(categories && categories.getBoundingClientRect().top <= 130));
    };

    const initialY = window.scrollY;
    lastScrollY.current = Math.max(0, initialY);
    const initializationFrame = window.requestAnimationFrame(() => {
      setIsScrolled(window.scrollY > 20);
      setIsVisible(true);
      updateActiveSection();
    });

    const handleScroll = () => {
      if (!ticking) {
        animationFrame = window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;
          updateActiveSection();

          if (currentScrollY <= 20) {
            setIsScrolled(false);
            setIsVisible(true);
            lastScrollY.current = Math.max(0, currentScrollY);
            ticking = false;
            return;
          }

          setIsScrolled(true);

          const delta = currentScrollY - lastScrollY.current;
          if (Math.abs(delta) >= 8) {
            if (delta > 0 && currentScrollY > 80) {
              setIsVisible(false);
            } else if (delta < 0) {
              setIsVisible(true);
            }
            lastScrollY.current = currentScrollY;
          }

          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.cancelAnimationFrame(animationFrame);
      window.cancelAnimationFrame(initializationFrame);
    };
  }, [pathname]);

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
      className={`store-motion w-full transition-[transform,background-color,border-color,box-shadow] duration-300 ease-in-out z-50 ${
        isVisible || isMenuOpen
          ? "translate-y-0"
          : "-translate-y-full pointer-events-none focus-within:translate-y-0 focus-within:pointer-events-auto"
      } ${
        overlaysHero
          ? `fixed top-0 left-0 right-0 ${
              isScrolled || isMenuOpen
                ? "bg-[#f5f5f5]/92 backdrop-blur-md border-b border-neutral-200/80 text-[#262626] shadow-2xs"
                : "bg-transparent text-[#262626] border-b border-transparent shadow-none"
            }`
          : "sticky top-0 bg-[#f5f5f5]/95 backdrop-blur-md text-[#262626] border-b border-neutral-200/80"
      }`}
    >
      <div
        className={`w-full max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-16 xl:px-24 flex items-center justify-between gap-4 transition-[height] duration-300 ${
          overlaysHero && !isScrolled ? "h-[72px] sm:h-24" : "h-16 sm:h-20"
        }`}
      >
        {/* Top-Left: Asymmetric Minimalist 3-Line Menu Toggle + Brand Logo */}
        <div className="flex items-center gap-3.5 sm:gap-5 shrink-0 min-w-0">
          <button
            ref={menuButtonRef}
            type="button"
            aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú de navegación"}
            aria-expanded={isMenuOpen}
            aria-controls="store-mobile-navigation"
            onClick={() => setIsMenuOpen((previous) => !previous)}
            className="store-menu-toggle -ml-2 h-11 w-11 inline-flex items-center justify-center rounded-lg text-[#262626] hover:bg-black/5 active:scale-95 transition-all cursor-pointer"
          >
            {isMenuOpen ? (
              <X aria-hidden="true" className="w-5 h-5" strokeWidth={1.75} />
            ) : (
              <svg
                aria-hidden="true"
                className="w-[21px] h-[15px]"
                viewBox="0 0 22 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <line x1="1" y1="2.5" x2="15" y2="2.5" />
                <line x1="1" y1="8" x2="21" y2="8" />
                <line x1="1" y1="13.5" x2="11" y2="13.5" />
              </svg>
            )}
          </button>

          <Logo
            size="sm"
            onClick={() => setIsMenuOpen(false)}
          />
        </div>

        {/* Top-Right: Minimal Monochrome Social Icons + Fine Outline Favorites & Bag */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Minimal Social Icons (Desktop / Tablet) */}
          <div className="hidden sm:flex items-center gap-1">
            <a
              href={STORE_SETTINGS.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook de PulsoTech"
              title="Facebook"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#262626]/80 hover:text-[#262626] hover:bg-black/5 transition-colors"
            >
              <SocialIcon network="facebook" className="w-[14px] h-[14px]" />
            </a>
            <a
              href={STORE_SETTINGS.social.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok de PulsoTech"
              title="TikTok"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#262626]/80 hover:text-[#262626] hover:bg-black/5 transition-colors"
            >
              <SocialIcon network="tiktok" className="w-[14px] h-[14px]" />
            </a>
            <a
              href={STORE_SETTINGS.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram de PulsoTech"
              title="Instagram"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#262626]/80 hover:text-[#262626] hover:bg-black/5 transition-colors"
            >
              <SocialIcon network="instagram" className="w-[15px] h-[15px]" />
            </a>
          </div>

          <span aria-hidden="true" className="hidden sm:block h-4 w-px bg-neutral-300 mx-1" />

          {/* Fine Outline Favorites Icon */}
          <Link
            href="/favoritos/"
            onClick={() => setIsMenuOpen(false)}
            aria-current={pathname.startsWith("/favoritos") ? "page" : undefined}
            aria-label="Ver favoritos guardados"
            title="Mis Favoritos"
            className="relative min-h-11 min-w-11 sm:min-h-9 sm:min-w-9 flex items-center justify-center rounded-full text-[#262626]/85 hover:text-[#262626] hover:bg-black/5 transition-colors cursor-pointer"
          >
            <Heart
              strokeWidth={1.75}
              className={`w-[18px] h-[18px] transition-transform duration-200 ${
                favoritesCount > 0 ? "text-[#262626] fill-[#262626]" : ""
              }`}
            />
            {favoritesCount > 0 && (
              <span
                key={favoritesCount}
                className="store-feedback absolute top-1 right-1 sm:-top-0.5 sm:-right-0.5 inline-flex items-center justify-center text-[9px] font-bold px-1 rounded-full bg-[#262626] text-white min-w-3.5 h-3.5 tabular-nums"
              >
                {favoritesCount}
              </span>
            )}
          </Link>

          {/* Fine Outline Bag Icon */}
          <button
            type="button"
            onClick={() => {
              setIsMenuOpen(false);
              setIsCartOpen(true);
            }}
            aria-label="Abrir bolsa de compra"
            title="Mi Bolsa"
            className="relative min-h-11 min-w-11 sm:min-h-9 sm:min-w-9 flex items-center justify-center rounded-full text-[#262626]/85 hover:text-[#262626] hover:bg-black/5 transition-colors cursor-pointer"
          >
            <ShoppingBag strokeWidth={1.75} className="w-[18px] h-[18px]" />
            {itemsCount > 0 && (
              <span
                key={itemsCount}
                className="store-feedback absolute top-1 right-1 sm:-top-0.5 sm:-right-0.5 inline-flex items-center justify-center text-[9px] font-bold px-1 rounded-full bg-[#262626] text-white min-w-3.5 h-3.5 tabular-nums"
              >
                {itemsCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Minimalist Architectural Navigation Drawer / Popover */}
      <nav
        id="store-mobile-navigation"
        aria-label="Menú de navegación"
        hidden={!isMenuOpen}
        className="absolute top-[calc(100%+6px)] inset-x-4 sm:right-auto sm:left-12 lg:left-16 xl:left-24 sm:w-80 max-h-[calc(100dvh-88px)] overflow-y-auto overscroll-contain rounded-xl border border-neutral-200/90 bg-white/98 backdrop-blur-xl text-[#262626] shadow-[0_20px_50px_rgba(0,0,0,0.08)] p-3"
      >
        <p className="px-3 pt-1 pb-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
          Navegación
        </p>
        <div className="space-y-0.5">
          {menuLinks.map(({ label, href, icon: Icon, active }) => (
            <Link
              key={label}
              href={href}
              onClick={closeMenu}
              aria-current={active ? "location" : undefined}
              className={`flex items-center gap-3 min-h-11 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
                active
                  ? "bg-[#f5f5f5] text-[#262626] font-semibold"
                  : "text-neutral-600 hover:bg-[#f5f5f5]/70 hover:text-[#262626]"
              }`}
            >
              <Icon aria-hidden="true" strokeWidth={1.75} className="h-4 w-4 shrink-0 text-neutral-500" />
              <span className="flex-1">{label}</span>
              <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 text-neutral-400" />
            </Link>
          ))}
        </div>

        <div className="mt-3 border-t border-neutral-100 pt-3 grid grid-cols-3 gap-2 text-[11px] font-medium text-neutral-500 sm:hidden">
          {(["facebook", "tiktok", "instagram"] as const).map((network) => (
            <a
              key={network}
              href={STORE_SETTINGS.social[network]}
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeMenu}
              className="flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-neutral-200/80 hover:bg-neutral-50 hover:text-[#262626]"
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
