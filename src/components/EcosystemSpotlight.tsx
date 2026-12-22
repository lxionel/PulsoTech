"use client";

import React from "react";

const TRUST_PILLARS = [
  {
    id: "originales",
    title: "Equipos originales",
    description: "Productos nuevos, sellados y verificados antes de cada entrega.",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 fill-none stroke-current" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    id: "compra",
    title: "Compra transparente",
    description: "Pagos por Yape, Plin o contraentrega coordinada.",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 fill-none stroke-current" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <path d="M2 10h20" />
      </svg>
    ),
  },
  {
    id: "asesoria",
    title: "Asesoría directa",
    description: "Resolvemos tus dudas por WhatsApp antes de confirmar tu pedido.",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 fill-none stroke-current" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
] as const;

export default function EcosystemSpotlight() {
  return (
    <section
      id="confianza"
      aria-label="Respaldo PulsoTech"
      className="w-full bg-[#f5f6f8] border-t border-[#e7eaef] py-14 sm:py-16"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-16 xl:px-20 lg:pr-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 sm:gap-9">
          {TRUST_PILLARS.map((pillar) => (
            <div key={pillar.id} className="flex items-start gap-4">
              <span className="w-11 h-11 rounded-xl bg-white border border-[#e7eaef] grid place-items-center shrink-0 text-[#14161a]">
                {pillar.icon}
              </span>
              <div>
                <h3 className="text-[15px] font-bold text-[#14161a]">
                  {pillar.title}
                </h3>
                <p className="mt-1 text-[13px] leading-relaxed text-[#5b616d]">
                  {pillar.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
