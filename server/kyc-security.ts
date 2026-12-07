import net from "node:net";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { TRPCError } from "@trpc/server";

const MAX_BYTES = 8 * 1024 * 1024;
const MAX_PIXELS = 40_000_000;
const CLAMAV_TIMEOUT_MS = Number(process.env.CLAMAV_TIMEOUT_MS ?? 15_000);

type KycImageType = "image/jpeg" | "image/png" | "image/webp";

function securityError(message: string, code: "BAD_REQUEST" | "PAYLOAD_TOO_LARGE" | "INTERNAL_SERVER_ERROR" = "BAD_REQUEST") {
  return new TRPCError({ code, message });
}

/**
 * Analyse ClamAV via clamd INSTREAM. L’absence de configuration est un refus
 * fermé : aucun document KYC ne doit être accepté sans analyse antivirus.
 */
export async function scanWithClamAv(data: Uint8Array): Promise<void> {
  const host = process.env.CLAMAV_HOST;
  const port = Number(process.env.CLAMAV_PORT ?? 3310);
  if (!host || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw securityError("ANTIVIRUS_UNAVAILABLE", "INTERNAL_SERVER_ERROR");
  }

  await new Promise<void>((resolve, reject) => {
    const socket = net.createConnection({ host, port });
    let response = "";
    let settled = false;
    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      if (error) reject(error);
      else resolve();
    };

    const timer = setTimeout(() => finish(securityError("ANTIVIRUS_TIMEOUT", "INTERNAL_SERVER_ERROR")), CLAMAV_TIMEOUT_MS);
    socket.on("connect", () => {
      socket.write(Buffer.from("zINSTREAM\\0", "ascii"));
      const chunkSize = 64 * 1024;
      for (let offset = 0; offset < data.byteLength; offset += chunkSize) {
        const chunk = Buffer.from(data.subarray(offset, Math.min(offset + chunkSize, data.byteLength)));
        const length = Buffer.allocUnsafe(4);
        length.writeUInt32BE(chunk.length, 0);
        socket.write(length);
        socket.write(chunk);
      }
      socket.end(Buffer.alloc(4));
    });
    socket.on("data", (chunk) => {
      response += chunk.toString("utf8");
      if (response.includes("FOUND")) {
        clearTimeout(timer);
        finish(securityError("ANTIVIRUS_THREAT_DETECTED", "BAD_REQUEST"));
      } else if (response.includes("OK")) {
        clearTimeout(timer);
        finish();
      } else if (response.includes("ERROR")) {
        clearTimeout(timer);
        finish(securityError("ANTIVIRUS_SCAN_FAILED", "INTERNAL_SERVER_ERROR"));
      }
    });
    socket.on("error", () => {
      clearTimeout(timer);
      finish(securityError("ANTIVIRUS_UNAVAILABLE", "INTERNAL_SERVER_ERROR"));
    });
    socket.on("close", () => {
      clearTimeout(timer);
      if (!settled) finish(securityError("ANTIVIRUS_SCAN_FAILED", "INTERNAL_SERVER_ERROR"));
    });
  });
}

/**
 * sharp ré-encode les pixels et ne recopie pas les métadonnées EXIF/XMP/IPTC.
 * rotate() applique l’orientation EXIF avant sa suppression pour éviter une
 * rotation incorrecte des pièces photographiées.
 */
export async function sanitizeAndScanKycImage(input: Uint8Array, contentType: KycImageType) {
  if (input.byteLength === 0 || input.byteLength > MAX_BYTES) {
    throw securityError("DOCUMENT_TROP_VOLUMINEUX", "PAYLOAD_TOO_LARGE");
  }

  await scanWithClamAv(input);

  let pipeline = sharp(input, { failOn: "error", limitInputPixels: MAX_PIXELS }).rotate();
  const metadata = await pipeline.metadata();
  if (!metadata.width || !metadata.height || metadata.width * metadata.height > MAX_PIXELS) {
    throw securityError("IMAGE_DIMENSIONS_INVALID");
  }

  if (contentType === "image/jpeg") pipeline = pipeline.jpeg({ quality: 92, mozjpeg: true });
  else if (contentType === "image/png") pipeline = pipeline.png({ compressionLevel: 9 });
  else pipeline = pipeline.webp({ quality: 92 });

  const sanitized = await pipeline.toBuffer();
  if (sanitized.byteLength === 0 || sanitized.byteLength > MAX_BYTES) {
    throw securityError("DOCUMENT_TROP_VOLUMINEUX", "PAYLOAD_TOO_LARGE");
  }
  await scanWithClamAv(sanitized);

  return {
    data: sanitized,
    sha256: createHash("sha256").update(sanitized).digest("hex"),
    contentType,
  };
}
