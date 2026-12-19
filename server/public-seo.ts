import type { Express } from "express";

export const PUBLIC_INDEXABLE_PATHS = [
  "/",
  "/offres",
  "/services",
  "/a-propos",
  "/contact",
  "/faq",
  "/mentions-legales",
  "/politique-confidentialite",
  "/cgu",
] as const;

export function normalizePublicOrigin(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) return "";
    return url.toString().replace(/\/$/, "");
  } catch {
    return "";
  }
}

export function getPublicOrigin(
  env: Partial<Pick<NodeJS.ProcessEnv, "PUBLIC_SITE_URL" | "EXPO_PUBLIC_SITE_URL">> = process.env as Partial<Pick<NodeJS.ProcessEnv, "PUBLIC_SITE_URL" | "EXPO_PUBLIC_SITE_URL">>,
): string {
  return normalizePublicOrigin(env.PUBLIC_SITE_URL ?? env.EXPO_PUBLIC_SITE_URL);
}

export function renderRobots(origin: string): string {
  if (!origin) return "User-agent: *\nDisallow: /\n";
  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /admin",
    "Disallow: /app",
    "Disallow: /api/",
    "Disallow: /auth/",
    "Disallow: /oauth/",
    `Sitemap: ${origin}/sitemap.xml`,
    "",
  ].join("\n");
}

export function renderSitemap(origin: string): string {
  const urls = PUBLIC_INDEXABLE_PATHS.map((path) => {
    const loc = `${origin}${path === "/" ? "" : path}`;
    return `  <url><loc>${loc}</loc></url>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function registerPublicSeoRoutes(app: Express) {
  app.get("/robots.txt", (_req, res) => {
    res.type("text/plain").set("X-Robots-Tag", "noarchive").send(renderRobots(getPublicOrigin()));
  });

  app.get("/sitemap.xml", (_req, res) => {
    const origin = getPublicOrigin();
    if (!origin) {
      res.status(404).type("text/plain").send("Sitemap unavailable until PUBLIC_SITE_URL is configured.");
      return;
    }
    res.type("application/xml").send(renderSitemap(origin));
  });
}
