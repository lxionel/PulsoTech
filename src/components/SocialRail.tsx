"use client";

import React from "react";
import { STORE_SETTINGS } from "@/data/products";
import { useCart } from "@/context/CartContext";

export default function SocialRail() {
  const { whatsappNumber } = useCart();
  const cleanPhone = (whatsappNumber || STORE_SETTINGS.whatsappNumber).replace(/\D/g, "");
  const waHref = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    "Hola, PulsoTech. Me gustaría consultar sobre sus productos."
  )}`;

  return (
    <>
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <linearGradient id="storeIgGrad" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#f09433" />
            <stop offset="0.5" stopColor="#dc2743" />
            <stop offset="1" stopColor="#bc1888" />
          </linearGradient>
        </defs>
      </svg>

      <aside
        aria-label="Redes sociales de PulsoTech"
        className="store-social-rail hidden lg:flex fixed right-4 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-2.5"
      >
        <a
          href={STORE_SETTINGS.social.instagram}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram de PulsoTech"
          className="store-soc store-soc-ig"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="url(#storeIgGrad)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="3" width="18" height="18" rx="5.5" />
            <circle cx="12" cy="12" r="4.2" />
            <circle cx="17.4" cy="6.6" r="1.1" fill="url(#storeIgGrad)" stroke="none" />
          </svg>
          <span>Instagram</span>
        </a>

        <a
          href={STORE_SETTINGS.social.tiktok}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="TikTok de PulsoTech"
          className="store-soc store-soc-tk"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#000000"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.3 2.6 2 4.3 5 4.5" />
          </svg>
          <span>TikTok</span>
        </a>

        <a
          href={STORE_SETTINGS.social.facebook}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Facebook de PulsoTech"
          className="store-soc store-soc-fb"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="10" fill="#1877f2" />
            <path
              fill="#ffffff"
              d="M13.4 21v-6.6h2.2l.4-2.7h-2.6V9.9c0-.8.3-1.3 1.4-1.3h1.3V6.2c-.2 0-1-.1-1.9-.1-2 0-3.3 1.2-3.3 3.4v1.2H8.7v2.7h2.2V21z"
            />
          </svg>
          <span>Facebook</span>
        </a>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp de PulsoTech"
          className="store-soc store-soc-wa"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3.5 20.5l1.2-4.2A8.5 8.5 0 1 1 8 19.4z" fill="#25d366" />
            <path
              fill="#ffffff"
              d="M9.2 8.8c.2 2.6 2.7 5.2 5.6 5.6l1.2-1.3-2-1-.9.8c-.9-.4-1.8-1.3-2.2-2.2l.8-.9-1-2z"
            />
          </svg>
          <span>WhatsApp</span>
        </a>
      </aside>
    </>
  );
}
