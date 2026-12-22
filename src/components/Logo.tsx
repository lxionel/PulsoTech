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
      ? "text-[24px] sm:text-[28px] md:text-[32px]"
      : size === "lg"
      ? "text-[30px] sm:text-[36px]"
      : "text-[26px] sm:text-[32px]";

  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="PulsoTech — Inicio"
      className={`inline-flex items-baseline group select-none ${className}`}
    >
      <span
        className={`store-serif font-normal tracking-[0.01em] leading-none transition-colors ${textSize} ${
          inverted ? "text-white" : "text-[#14161a]"
        }`}
      >
        {showText ? "PulsoTech" : "PT"}
      </span>
    </Link>
  );
}
