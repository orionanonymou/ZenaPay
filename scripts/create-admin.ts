import "dotenv/config";
import { randomBytes } from "node:crypto";

import { adminCredentials } from "../drizzle/schema";
import { encryptTotpSecret, hashPassword } from "../server/admin-auth";
import { getDb, getUserByOpenId, upsertUser } from "../server/db";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function base32(bytes: Buffer) {
  let bits = "";
  for (const byte of bytes) bits += byte.toString(2).padStart(8, "0");
  let output = "";
  for (let index = 0; index < bits.length; index += 5) output += alphabet[parseInt(bits.slice(index, index + 5).padEnd(5, "0"), 2)];
  return output;
}

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const totpSecret = process.env.ADMIN_TOTP_SECRET?.replace(/\s/g, "") || base32(randomBytes(20));
if (!email || !password || password.length < 12) throw new Error("ADMIN_EMAIL et ADMIN_PASSWORD (12 caractères minimum) sont requis");

const openId = `tchadpay-admin:${email}`;
await upsertUser({ openId, email, name: "Administrateur TchadPay", loginMethod: "admin", role: "admin" });
const user = await getUserByOpenId(openId);
const db = await getDb();
if (!user || !db) throw new Error("Base de données indisponible ou utilisateur non créé");
await db.insert(adminCredentials).values({ userId: user.id, email, passwordHash: hashPassword(password), totpSecretCiphertext: encryptTotpSecret(totpSecret), totpEnabled: 1 }).onDuplicateKeyUpdate({ set: { email, passwordHash: hashPassword(password), totpSecretCiphertext: encryptTotpSecret(totpSecret), totpEnabled: 1, failedAttempts: 0, lockedUntil: null } });
console.log(`Compte admin provisionné pour ${email}.`);
console.log(`Secret TOTP à enregistrer dans votre application d’authentification : ${totpSecret}`);
