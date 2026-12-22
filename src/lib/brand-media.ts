import { isSafeImageSource } from "./content-security.ts";

export type StoredBrandEntry = string | { name: string; logo?: string };

export function normalizeBrandKey(name: string): string {
  return name.trim().toLocaleLowerCase();
}

export function getBrandLogo(brandLogos: Record<string, string>, brandName: string): string | undefined {
  const key = normalizeBrandKey(brandName);
  if (!key) return undefined;
  return brandLogos[key];
}

export function parseBrandsSetting(raw: unknown): { brands: string[]; brandLogos: Record<string, string> } {
  const brands: string[] = [];
  const brandLogos: Record<string, string> = {};
  if (!Array.isArray(raw)) return { brands, brandLogos };

  const seen = new Set<string>();
  for (const entry of raw) {
    let name = "";
    let logo = "";
    if (typeof entry === "string") {
      name = entry.trim();
    } else if (entry && typeof entry === "object" && !Array.isArray(entry)) {
      const record = entry as Record<string, unknown>;
      if (typeof record.name === "string") name = record.name.trim();
      if (typeof record.logo === "string") logo = record.logo.trim();
    }
    if (!name || name.length > 100) continue;
    const key = normalizeBrandKey(name);
    if (seen.has(key)) continue;
    seen.add(key);
    brands.push(name);
    if (logo && isSafeImageSource(logo)) {
      brandLogos[key] = logo;
    }
  }

  return { brands, brandLogos };
}

export function serializeBrandsSetting(
  brands: string[],
  brandLogos: Record<string, string>
): StoredBrandEntry[] {
  return brands.map((name) => {
    const logo = getBrandLogo(brandLogos, name);
    return logo && isSafeImageSource(logo) ? { name, logo } : name;
  });
}

export interface LogoCropBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function findTrimmedLogoBounds(
  data: Uint8ClampedArray | number[],
  width: number,
  height: number
): LogoCropBounds {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];
      const isTransparent = a < 18;
      const isNearWhite = r >= 244 && g >= 244 && b >= 244;
      if (!isTransparent && !isNearWhite) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return { x: 0, y: 0, width, height };
  }

  const pad = Math.max(2, Math.round(Math.max(maxX - minX + 1, maxY - minY + 1) * 0.04));
  const x = Math.max(0, minX - pad);
  const y = Math.max(0, minY - pad);
  const right = Math.min(width - 1, maxX + pad);
  const bottom = Math.min(height - 1, maxY + pad);

  return {
    x,
    y,
    width: Math.max(1, right - x + 1),
    height: Math.max(1, bottom - y + 1),
  };
}

function renderTrimmedLogoDataUrl(rawUrl: string, maxSize = 320): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onerror = () => reject(new Error("El archivo no es una imagen válida."));
    img.onload = () => {
      try {
        const srcW = Math.max(1, img.naturalWidth || maxSize);
        const srcH = Math.max(1, img.naturalHeight || maxSize);
        const probeCanvas = document.createElement("canvas");
        probeCanvas.width = srcW;
        probeCanvas.height = srcH;
        const probeCtx = probeCanvas.getContext("2d", { willReadFrequently: true });
        if (!probeCtx) {
          resolve(rawUrl);
          return;
        }
        probeCtx.drawImage(img, 0, 0, srcW, srcH);
        const imageData = probeCtx.getImageData(0, 0, srcW, srcH);
        const bounds = findTrimmedLogoBounds(imageData.data, srcW, srcH);

        const scale = Math.min(1, maxSize / Math.max(bounds.width, bounds.height));
        const outW = Math.max(1, Math.round(bounds.width * scale));
        const outH = Math.max(1, Math.round(bounds.height * scale));
        const outCanvas = document.createElement("canvas");
        outCanvas.width = outW;
        outCanvas.height = outH;
        const outCtx = outCanvas.getContext("2d");
        if (!outCtx) {
          resolve(rawUrl);
          return;
        }
        outCtx.drawImage(
          probeCanvas,
          bounds.x,
          bounds.y,
          bounds.width,
          bounds.height,
          0,
          0,
          outW,
          outH
        );
        const webp = outCanvas.toDataURL("image/webp", 0.92);
        resolve(webp.startsWith("data:image/webp") ? webp : outCanvas.toDataURL("image/png"));
      } catch {
        resolve(rawUrl);
      }
    };
    img.src = rawUrl;
  });
}

const trimmedLogoCache = new Map<string, string>();

export async function trimDataUrlLogo(src: string): Promise<string> {
  if (!src.startsWith("data:image/")) return src;
  const cached = trimmedLogoCache.get(src);
  if (cached) return cached;
  try {
    const trimmed = await renderTrimmedLogoDataUrl(src, 320);
    trimmedLogoCache.set(src, trimmed);
    return trimmed;
  } catch {
    return src;
  }
}

export function compressBrandLogoFile(file: File, maxSize = 320): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo leer el archivo del logo."));
    reader.onabort = () => reject(new Error("La carga del logo se interrumpió."));
    reader.onload = () => {
      const rawUrl = typeof reader.result === "string" ? reader.result : "";
      if (!rawUrl) {
        reject(new Error("No se pudo leer la imagen del logo."));
        return;
      }
      renderTrimmedLogoDataUrl(rawUrl, maxSize).then(resolve, reject);
    };
    reader.readAsDataURL(file);
  });
}
