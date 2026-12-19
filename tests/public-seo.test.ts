import { describe, expect, it } from "vitest";

import { getPublicOrigin, normalizePublicOrigin, renderRobots, renderSitemap } from "../server/public-seo";

describe("public SEO documents", () => {
  it("accepts only an HTTPS public origin", () => {
    expect(normalizePublicOrigin("https://zenapay.example/")).toBe("https://zenapay.example");
    expect(normalizePublicOrigin("http://localhost:8081")).toBe("");
    expect(normalizePublicOrigin("https://zenapay.example/path")).toBe("https://zenapay.example/path");
    expect(normalizePublicOrigin("https://user:pass@zenapay.example")).toBe("");
  });

  it("prefers the server-only public origin variable", () => {
    expect(getPublicOrigin({ PUBLIC_SITE_URL: "https://zenapay.example", EXPO_PUBLIC_SITE_URL: "https://fallback.example" })).toBe("https://zenapay.example");
    expect(getPublicOrigin({ EXPO_PUBLIC_SITE_URL: "https://fallback.example" })).toBe("https://fallback.example");
  });

  it("keeps an unconfigured preview out of search indexes", () => {
    expect(renderRobots("")).toContain("Disallow: /");
  });

  it("excludes private routes and lists only approved public routes", () => {
    const robots = renderRobots("https://zenapay.example");
    const sitemap = renderSitemap("https://zenapay.example");
    expect(robots).toContain("Disallow: /admin");
    expect(robots).toContain("Disallow: /app");
    expect(robots).toContain("Sitemap: https://zenapay.example/sitemap.xml");
    expect(sitemap).toContain("https://zenapay.example/offres");
    expect(sitemap).not.toContain("/admin");
    expect(sitemap).not.toContain("/app");
  });
});
