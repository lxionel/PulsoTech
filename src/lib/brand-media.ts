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

export function compressBrandLogoFile(file: File, maxSize = 240): Promise<string> {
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
      const img = new Image();
      img.onerror = () => reject(new Error("El archivo no es una imagen válida."));
      img.onload = () => {
        try {
          const scale = Math.min(1, maxSize / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
          const width = Math.max(1, Math.round((img.naturalWidth || maxSize) * scale));
          const height = Math.max(1, Math.round((img.naturalHeight || maxSize) * scale));
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(rawUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const webp = canvas.toDataURL("image/webp", 0.9);
          resolve(webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/png"));
        } catch {
          resolve(rawUrl);
        }
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}
