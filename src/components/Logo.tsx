"use client";

import React from "react";
import Link from "next/link";

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
  inverted?: boolean;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}

export default function Logo({
  className = "",
  showText = true,
  size = "md",
  inverted = false,
  onClick,
}: LogoProps) {
  const textSize =
    size === "sm"
      ? "text-[21px] sm:text-[24px]"
      : size === "lg"
      ? "text-[26px] sm:text-[30px]"
      : "text-[23px] sm:text-[26px]";

  const dotSize =
    size === "sm"
      ? "w-[5px] h-[5px]"
      : size === "lg"
      ? "w-[6px] h-[6px]"
      : "w-[5.5px] h-[5.5px]";

  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="PulsoTech — Inicio"
      className={`inline-flex items-baseline group select-none ${className}`}
    >
      {showText ? (
        <>
          <span
            className={`font-black tracking-[-0.055em] leading-none transition-colors ${textSize} ${
              inverted ? "text-white" : "text-[#111215]"
            }`}
          >
            PULSO
            <span
              className={`font-semibold tracking-[-0.03em] transition-colors ${
                inverted
                  ? "text-white/55 group-hover:text-white"
                  : "text-[#6b6f78] group-hover:text-[#111215]"
              }`}
            >
              TECH
            </span>
          </span>
          <span
            aria-hidden="true"
            className={`inline-block rounded-full ml-0.5 mb-[1px] transition-transform duration-200 group-hover:scale-125 ${dotSize} ${
              inverted ? "bg-white" : "bg-[#111215]"
            }`}
          />
        </>
      ) : (
        <span
          className={`font-black tracking-[-0.06em] leading-none ${textSize} ${
            inverted ? "text-white" : "text-[#111215]"
          }`}
        >
          PT
          <span
            aria-hidden="true"
            className={`inline-block rounded-full ml-0.5 mb-[1px] ${dotSize} ${
              inverted ? "bg-white" : "bg-[#111215]"
            }`}
          />
        </span>
      )}
    </Link>
  );
}
