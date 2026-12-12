import { createHmac, timingSafeEqual } from "node:crypto";
import type { Request, Response } from "express";

function allowedWebhookIps() {
  return new Set((process.env.CARD_PROVIDER_WEBHOOK_IPS ?? "").split(",").map((value) => value.trim()).filter(Boolean));
}

export function verifyCardProviderWebhook(req: Request): Buffer | null {
  const secret = process.env.CARD_PROVIDER_WEBHOOK_SECRET;
  const signature = req.header("x-provider-signature");
  const timestamp = req.header("x-provider-timestamp");
  const sourceIp = req.ip;
  if (!secret || !signature || !timestamp || !Buffer.isBuffer(req.body)) return null;
  const timestampNumber = Number(timestamp);
  if (!Number.isInteger(timestampNumber) || Math.abs(Date.now() - timestampNumber * 1000) > 5 * 60_000) return null;
  const ips = allowedWebhookIps();
  if (ips.size > 0 && !ips.has(sourceIp ?? "")) return null;
  const expected = createHmac("sha256", secret).update(`${timestampNumber}.${req.body.toString("utf8")}`).digest("hex");
  const actual = Buffer.from(signature.replace(/^sha256=/, ""), "hex");
  const expectedBuffer = Buffer.from(expected, "hex");
  if (actual.length !== expectedBuffer.length || !timingSafeEqual(actual, expectedBuffer)) return null;
  return req.body;
}

export function handleCardProviderWebhook(req: Request, res: Response) {
  if (!verifyCardProviderWebhook(req)) {
    res.status(401).json({ error: "invalid_webhook" });
    return;
  }
  // No provider adapter is enabled yet. Do not mutate cards from an unimplemented event schema.
  res.status(501).json({ error: "provider_not_configured" });
}
