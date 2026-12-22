import test from "node:test";
import assert from "node:assert/strict";
import { parseBrandsSetting, serializeBrandsSetting, getBrandLogo } from "../src/lib/brand-media.ts";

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
