import { getSupabase } from "./supabase";

type KycStatus = "pending" | "approved" | "rejected";
type DocumentType = "cni" | "passport" | "driving_license";
type Row = Record<string, any>;

function mapSubmission(row: Row) {
  if (!row) return row;
  return {
    id: Number(row.id), userId: Number(row.user_id), status: row.status as KycStatus, documentType: row.document_type as DocumentType,
    firstName: row.first_name, lastName: row.last_name, gender: row.gender, dateOfBirth: row.date_of_birth, placeOfBirth: row.place_of_birth, profession: row.profession, maritalStatus: row.marital_status, contactEmail: row.contact_email, addressCity: row.address_city, addressNeighborhood: row.address_neighborhood, addressStreet: row.address_street, idIssuedAt: row.id_issued_at, idNumber: row.id_number, idIssuedBy: row.id_issued_by,
    idDocumentKey: row.id_document_key, idDocumentBackKey: row.id_document_back_key, selfieKey: row.selfie_key, idDocumentSha256: row.id_document_sha256, idDocumentBackSha256: row.id_document_back_sha256, selfieSha256: row.selfie_sha256, advancedIdDocumentKey: row.advanced_id_document_key, advancedSelfieHoldingKey: row.advanced_selfie_holding_key, advancedIdDocumentSha256: row.advanced_id_document_sha256, advancedSelfieHoldingSha256: row.advanced_selfie_holding_sha256,
    rejectionReason: row.rejection_reason, submittedAt: new Date(row.submitted_at), reviewedAt: row.reviewed_at ? new Date(row.reviewed_at) : null,
    reviewedBy: row.reviewed_by == null ? null : Number(row.reviewed_by), expiresAt: row.expires_at ? new Date(row.expires_at) : null,
    createdAt: new Date(row.created_at), updatedAt: new Date(row.updated_at),
  };
}
function mapAudit(row: Row) { return { id: Number(row.id), submissionId: Number(row.submission_id), adminUserId: Number(row.admin_user_id), action: row.action, reason: row.reason, createdAt: new Date(row.created_at) }; }
function mapUser(row: Row | null) { return row ? { id: Number(row.id), name: row.name, email: row.email, openId: row.open_id } : null; }
function encodeCursor(cursor: { submittedAt: string; id: number }) { return Buffer.from(JSON.stringify(cursor), "utf8").toString("base64url"); }
function decodeCursor(cursor?: string | null) {
  if (!cursor) return undefined;
  try { const parsed = JSON.parse(Buffer.from(cursor, "base64url").toString("utf8")) as Partial<{ submittedAt: string; id: number }>; if (typeof parsed.submittedAt !== "string" || typeof parsed.id !== "number" || !Number.isInteger(parsed.id) || parsed.id < 1 || Number.isNaN(new Date(parsed.submittedAt).getTime())) return undefined; return { submittedAt: new Date(parsed.submittedAt).toISOString(), id: parsed.id }; } catch { return undefined; }
}

export async function getLatestKyc(userId: number) {
  const { data, error } = await getSupabase().from("kyc_submissions").select("*").eq("user_id", userId).order("submitted_at", { ascending: false }).limit(1).maybeSingle();
  if (error) throw new Error("DATABASE_UNAVAILABLE");
  return data ? mapSubmission(data) : undefined;
}
export async function getKycSubmission(submissionId: number) {
  const { data, error } = await getSupabase().from("kyc_submissions").select("*").eq("id", submissionId).limit(1).maybeSingle();
  if (error) throw new Error("DATABASE_UNAVAILABLE");
  return data ? mapSubmission(data) : undefined;
}
export async function createKycSubmission(input: { userId: number; documentType: DocumentType; idDocumentKey: string; idDocumentBackKey?: string; selfieKey: string; idDocumentSha256: string; idDocumentBackSha256?: string; selfieSha256: string; firstName: string; lastName: string; gender: string; dateOfBirth: string; placeOfBirth: string; profession: string; maritalStatus: string; contactEmail: string; addressCity: string; addressNeighborhood: string; addressStreet: string; idIssuedAt: string; idNumber: string; idIssuedBy: string }) {
  const { data, error } = await getSupabase().from("kyc_submissions").insert({ user_id: input.userId, document_type: input.documentType, first_name: input.firstName, last_name: input.lastName, gender: input.gender, date_of_birth: input.dateOfBirth, place_of_birth: input.placeOfBirth, profession: input.profession, marital_status: input.maritalStatus, contact_email: input.contactEmail, address_city: input.addressCity, address_neighborhood: input.addressNeighborhood, address_street: input.addressStreet, id_issued_at: input.idIssuedAt, id_number: input.idNumber, id_issued_by: input.idIssuedBy, id_document_key: input.idDocumentKey, id_document_back_key: input.idDocumentBackKey ?? null, selfie_key: input.selfieKey, id_document_sha256: input.idDocumentSha256, id_document_back_sha256: input.idDocumentBackSha256 ?? null, selfie_sha256: input.selfieSha256, status: "pending" }).select("*").single();
  if (error) throw new Error("DATABASE_UNAVAILABLE");
  return mapSubmission(data);
}
export async function attachAdvancedDocuments(input: { submissionId: number; userId: number; idDocumentKey: string; selfieHoldingKey: string; idDocumentSha256: string; selfieHoldingSha256: string }) { const prefix = `private/kyc/${input.userId}/advanced/`; if (!input.idDocumentKey.startsWith(prefix) || !input.selfieHoldingKey.startsWith(prefix)) throw new Error("DOCUMENT_KEY_INVALID"); const { data, error } = await getSupabase().from("kyc_submissions").update({ advanced_id_document_key: input.idDocumentKey, advanced_selfie_holding_key: input.selfieHoldingKey, advanced_id_document_sha256: input.idDocumentSha256, advanced_selfie_holding_sha256: input.selfieHoldingSha256, updated_at: new Date().toISOString() }).eq("id", input.submissionId).eq("user_id", input.userId).eq("status", "pending").select("*").single(); if (error) throw new Error("DATABASE_UNAVAILABLE"); return mapSubmission(data); }
export async function createAdvancedKycSubmission(input: { userId: number; idDocumentKey: string; selfieHoldingKey: string; idDocumentSha256: string; selfieHoldingSha256: string }) {
  const prefix = `private/kyc/${input.userId}/advanced/`;
  if (!input.idDocumentKey.startsWith(prefix) || !input.selfieHoldingKey.startsWith(prefix)) throw new Error("DOCUMENT_KEY_INVALID");
  const { data: pending, error: pendingError } = await getSupabase().from("kyc_submissions").select("id").eq("user_id", input.userId).eq("status", "pending").not("advanced_id_document_key", "is", null).limit(1).maybeSingle();
  if (pendingError) throw new Error("DATABASE_UNAVAILABLE");
  if (pending) throw new Error("ADVANCED_KYC_ALREADY_PENDING");
  const { data: previous, error: previousError } = await getSupabase().from("kyc_submissions").select("document_type,id_document_key,selfie_key,id_document_sha256,selfie_sha256").eq("user_id", input.userId).eq("status", "approved").order("submitted_at", { ascending: false }).limit(1).maybeSingle();
  if (previousError) throw new Error("DATABASE_UNAVAILABLE");
  if (!previous) throw new Error("STANDARD_KYC_REQUIRED");
  const { data, error } = await getSupabase().from("kyc_submissions").insert({ user_id: input.userId, document_type: previous.document_type, id_document_key: previous.id_document_key, selfie_key: previous.selfie_key, id_document_sha256: previous.id_document_sha256, selfie_sha256: previous.selfie_sha256, advanced_id_document_key: input.idDocumentKey, advanced_selfie_holding_key: input.selfieHoldingKey, advanced_id_document_sha256: input.idDocumentSha256, advanced_selfie_holding_sha256: input.selfieHoldingSha256, status: "pending" }).select("*").single();
  if (error) throw new Error("DATABASE_UNAVAILABLE");
  return mapSubmission(data);
}

export async function listAdminKyc(input: { status?: KycStatus; documentType?: DocumentType; search?: string; cursor?: string; limit: number }) {
  const supabase = getSupabase();
  const cursor = decodeCursor(input.cursor);
  if (input.cursor && !cursor) throw new Error("KYC_CURSOR_INVALID");
  let query = supabase.from("kyc_submissions").select("*").order("submitted_at", { ascending: false }).order("id", { ascending: false }).limit(input.limit + 1);
  if (input.status) query = query.eq("status", input.status);
  if (input.documentType) query = query.eq("document_type", input.documentType);
  if (cursor) query = query.or(`submitted_at.lt.${cursor.submittedAt},and(submitted_at.eq.${cursor.submittedAt},id.lt.${cursor.id})`);
  const { data, error } = await query;
  if (error) throw new Error("DATABASE_UNAVAILABLE");
  let rows = (data ?? []) as Row[];
  const userIds = [...new Set(rows.map((row) => Number(row.user_id)))];
  let users: Row[] = [];
  if (userIds.length) {
    const userQuery = supabase.from("users").select("id,name,email,open_id").in("id", userIds);
    const result = input.search?.trim() ? await userQuery.or(`name.ilike.%${input.search.trim().slice(0, 120)}%,email.ilike.%${input.search.trim().slice(0, 120)}%,open_id.ilike.%${input.search.trim().slice(0, 120)}%`) : await userQuery;
    if (result.error) throw new Error("DATABASE_UNAVAILABLE");
    users = (result.data ?? []) as Row[];
    if (input.search?.trim()) { const allowed = new Set(users.map((user) => Number(user.id))); rows = rows.filter((row) => allowed.has(Number(row.user_id))); }
  }
  const page = rows.slice(0, input.limit);
  const byId = new Map(users.map((user) => [Number(user.id), user]));
  const items = page.map((row) => ({ submission: mapSubmission(row), user: mapUser(byId.get(Number(row.user_id)) ?? null) }));
  const last = page[page.length - 1];
  return { items, nextCursor: rows.length > input.limit && last ? encodeCursor({ submittedAt: new Date(last.submitted_at).toISOString(), id: Number(last.id) }) : null };
}
export async function getAdminKycDetail(submissionId: number) {
  const { data, error } = await getSupabase().from("kyc_submissions").select("*").eq("id", submissionId).limit(1).maybeSingle();
  if (error) throw new Error("DATABASE_UNAVAILABLE");
  if (!data) return undefined;
  const { data: user, error: userError } = await getSupabase().from("users").select("id,name,email,open_id").eq("id", data.user_id).limit(1).maybeSingle();
  if (userError) throw new Error("DATABASE_UNAVAILABLE");
  return { submission: mapSubmission(data), user: mapUser(user as Row | null) };
}
export async function listKycAudit(submissionId: number) {
  const { data, error } = await getSupabase().from("kyc_audit_logs").select("*").eq("submission_id", submissionId).order("created_at", { ascending: false }).limit(50);
  if (error) throw new Error("DATABASE_UNAVAILABLE");
  return (data ?? []).map(mapAudit);
}
export async function listPendingKyc() { const result = await listAdminKyc({ status: "pending", limit: 50 }); return result.items.map((item) => item.submission); }
export async function reviewKyc(input: { submissionId: number; adminUserId: number; status: "approved" | "rejected"; reason?: string }) {
  const supabase = getSupabase();
  const { data: current, error: currentError } = await supabase.from("kyc_submissions").select("user_id,status").eq("id", input.submissionId).eq("status", "pending").limit(1).maybeSingle();
  if (currentError) throw new Error("DATABASE_UNAVAILABLE");
  if (!current) return undefined;
  const { data: updated, error: updateError } = await supabase.from("kyc_submissions").update({ status: input.status, rejection_reason: input.status === "rejected" ? input.reason : null, reviewed_at: new Date().toISOString(), reviewed_by: input.adminUserId }).eq("id", input.submissionId).eq("status", "pending").select("id").maybeSingle();
  if (updateError) throw new Error("DATABASE_UNAVAILABLE");
  if (!updated) return undefined;
  const { error: auditError } = await supabase.from("kyc_audit_logs").insert({ submission_id: input.submissionId, admin_user_id: input.adminUserId, action: input.status, reason: input.reason ?? null });
  if (auditError) throw new Error("DATABASE_UNAVAILABLE");
  return Number(current.user_id);
}
export async function addKycViewAudit(submissionId: number, adminUserId: number) {
  const { error } = await getSupabase().from("kyc_audit_logs").insert({ submission_id: submissionId, admin_user_id: adminUserId, action: "viewed_document" });
  if (error) throw new Error("DATABASE_UNAVAILABLE");
}
