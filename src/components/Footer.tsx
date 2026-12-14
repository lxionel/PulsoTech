"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { STORE_SETTINGS } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useProducts } from "@/context/ProductsContext";
import { COMPLAINT_BOOK_ENABLED } from "@/data/store-policies";
import Logo from "./Logo";
import SocialIcon from "./SocialIcon";

const sections = [
  {
    title: "Tienda",
    links: [
      { label: "Catálogo", href: "/#catalogo" },
      { label: "Audífonos", href: "/catalogo/?categoria=aud%C3%ADfonos#seccion-categoria" },
      { label: "Mis favoritos", href: "/favoritos/" },
      { label: "Mi bolsa", href: "/bolsa/" },
    ],
  },
  {
    title: "Ayuda",
    links: [
      { label: "Garantía y entregas", href: "/garantia-y-entregas/" },
      { label: COMPLAINT_BOOK_ENABLED ? "Libro de Reclamaciones" : "Atención y reclamos", href: "/reclamaciones/" },
    ],
  },
  {
    title: "Información",
    links: [
      { label: "Privacidad", href: "/privacidad/" },
      { label: "Términos y condiciones", href: "/terminos/" },
    ],
  },
];

const networks = [
  { name: "instagram", label: "Instagram" },
  { name: "tiktok", label: "TikTok" },
  { name: "facebook", label: "Facebook" },
] as const;

const PAYMENT_METHODS = ["Yape", "Plin", "Transferencia", "Contraentrega"] as const;

export default function Footer() {
  const { whatsappNumber } = useCart();
  const { commerceSettings } = useProducts();
  const footerRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const whatsapp = `https://wa.me/${(whatsappNumber || "").replace(/\D/g, "")}`;

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <footer
      ref={footerRef}
      id="garantia"
      data-in-view={inView}
      className="store-footer bg-[#0d0e11] text-white border-t border-white/10"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 60% 35% at 50% 0%, rgba(255,255,255,0.06) 0%, rgba(13,14,17,0) 70%)",
      }}
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-12 lg:px-16 xl:px-24">
        <div className="flex flex-col gap-6 border-b border-white/12 py-10 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:py-12">
          <div>
            <Logo size="lg" inverted className="w-fit" />
            <p className="mt-3 text-sm text-white/60 leading-relaxed">Chimbote, Perú</p>
            {commerceSettings.owner && (
              <p className="mt-1.5 text-xs text-white/50 leading-6">
                {commerceSettings.owner}
                {commerceSettings.ruc && <> · RUC {commerceSettings.ruc}</>}
              </p>
            )}
          </div>
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="store-btn-sheen inline-flex min-h-12 w-fit items-center justify-center gap-3 rounded-xl bg-white px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#0d0e11] transition-colors hover:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Contactar por WhatsApp <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid gap-8 py-9 sm:py-11 lg:grid-cols-[1fr_3fr] lg:gap-16">
          <div className="order-last border-t border-white/12 pt-6 lg:order-first lg:border-0 lg:pt-0">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-white/50">Síguenos</h2>
            <nav aria-label="Redes sociales de PulsoTech" className="mt-4 flex items-center gap-2.5">
              {networks.map((network) => (
                <a
                  key={network.name}
                  href={STORE_SETTINGS.social[network.name]}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${network.label} de PulsoTech`}
                  title={network.label}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white/85 transition-colors hover:border-white hover:bg-white hover:text-[#0d0e11] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  <SocialIcon network={network.name} className="h-[18px] w-[18px]" />
                </a>
              ))}
            </nav>
          </div>
          <nav aria-label="Enlaces del pie de página" className="grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-3 sm:gap-8">
            {sections.map((section) => (
              <div
                key={section.title}
                className={
                  section.title === "Información"
                    ? "col-span-2 border-t border-white/12 pt-5 sm:col-span-1 sm:border-0 sm:pt-0"
                    : ""
                }
              >
                <h2 className="mb-2.5 text-xs font-bold uppercase tracking-[0.16em] text-white/50">
                  {section.title}
                </h2>
                <ul className={section.title === "Información" ? "flex flex-wrap gap-x-6 sm:block" : ""}>
                  {section.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-flex min-h-11 items-center py-2 text-[13px] text-white/80 hover:text-white leading-relaxed underline-offset-4 hover:underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/12 py-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <div className="flex flex-wrap items-center gap-2">
            {PAYMENT_METHODS.map((method) => (
              <span
                key={method}
                className="px-2.5 py-1 rounded bg-white/8 text-white/85 font-semibold"
              >
                {method}
              </span>
            ))}
          </div>
          <p>© {new Date().getFullYear()} {STORE_SETTINGS.name} · Perú. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
