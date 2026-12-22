import test from "node:test";
import assert from "node:assert/strict";
import { parseBrandsSetting, serializeBrandsSetting, getBrandLogo, findTrimmedLogoBounds } from "../src/lib/brand-media.ts";

test("parseBrandsSetting reads legacy strings and structured brand logos safely", () => {
  const parsed = parseBrandsSetting([
    "Xiaomi",
    { name: "Redmi", logo: "https://cdn.example.com/redmi.webp" },
    { name: "Sony", logo: "javascript:alert(1)" },
    { name: "redmi", logo: "https://cdn.example.com/duplicate.webp" },
  ]);

  assert.deepEqual(parsed.brands, ["Xiaomi", "Redmi", "Sony"]);
  assert.equal(getBrandLogo(parsed.brandLogos, "Redmi"), "https://cdn.example.com/redmi.webp");
  assert.equal(getBrandLogo(parsed.brandLogos, "REDMI"), "https://cdn.example.com/redmi.webp");
  assert.equal(getBrandLogo(parsed.brandLogos, "Sony"), undefined);
});

test("serializeBrandsSetting preserves plain strings for brands without logos", () => {
  const serialized = serializeBrandsSetting(
    ["Xiaomi", "Redmi"],
    { redmi: "data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=" }
  );

  assert.deepEqual(serialized, [
    "Xiaomi",
    { name: "Redmi", logo: "data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=" },
  ]);
});

test("findTrimmedLogoBounds crops empty white and transparent borders around a centered mark", () => {
  const width = 20;
  const height = 20;
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = 255;
    pixels[i + 1] = 255;
    pixels[i + 2] = 255;
    pixels[i + 3] = 255;
  }
  for (let y = 7; y <= 12; y++) {
    for (let x = 8; x <= 11; x++) {
      const idx = (y * width + x) * 4;
      pixels[idx] = 255;
      pixels[idx + 1] = 105;
      pixels[idx + 2] = 0;
      pixels[idx + 3] = 255;
    }
  }

  const bounds = findTrimmedLogoBounds(pixels, width, height);
  assert.ok(bounds.x >= 5 && bounds.x <= 8);
  assert.ok(bounds.y >= 4 && bounds.y <= 7);
  assert.ok(bounds.width < 12);
  assert.ok(bounds.height < 12);
});
