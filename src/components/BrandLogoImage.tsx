"use client";

import React, { useEffect, useState } from "react";
import { trimDataUrlLogo } from "@/lib/brand-media";
import { getAssetUrl } from "@/utils/paths";

interface BrandLogoImageProps {
  src: string;
  alt: string;
  className?: string;
}

export default function BrandLogoImage({ src, alt, className = "max-h-12 max-w-[104px] object-contain" }: BrandLogoImageProps) {
  const [resolved, setResolved] = useState<{ source: string; output: string } | null>(null);

  useEffect(() => {
    if (!src.startsWith("data:image/")) return;
    let cancelled = false;
    void trimDataUrlLogo(src).then((trimmed) => {
      if (!cancelled) setResolved({ source: src, output: trimmed });
    });
    return () => {
      cancelled = true;
    };
  }, [src]);

  const displaySrc = resolved && resolved.source === src ? resolved.output : getAssetUrl(src);

  return <img src={displaySrc} alt={alt} className={className} />;
}
