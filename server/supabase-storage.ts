import { getSupabase } from "./supabase";

const BUCKET = "kyc-documents";
export async function uploadPrivateKycDocument(path: string, data: Buffer, contentType: string) { const { error } = await getSupabase().storage.from(BUCKET).upload(path, data, { contentType, upsert: false }); if (error) throw new Error("KYC_STORAGE_UNAVAILABLE"); return { bucket: BUCKET, path }; }
export async function createPrivateKycSignedUrl(path: string, expiresInSeconds = 60) { if (!Number.isInteger(expiresInSeconds) || expiresInSeconds < 10 || expiresInSeconds > 300) throw new Error("SIGNED_URL_EXPIRY_INVALID"); const { data, error } = await getSupabase().storage.from(BUCKET).createSignedUrl(path, expiresInSeconds); if (error || !data?.signedUrl) throw new Error("KYC_STORAGE_UNAVAILABLE"); return data.signedUrl; }
