import { getSupabase } from "./supabase";
import { safeSearch } from "./postgrest";

type Row = Record<string, any>;
function encode(id: number) { return Buffer.from(String(id), "utf8").toString("base64url"); }
function decode(value?: string) { if (!value) return undefined; try { const id = Number(Buffer.from(value, "base64url").toString("utf8")); return Number.isInteger(id) && id > 0 ? id : undefined; } catch { return undefined; } }
function mapUser(row: Row) { return { id: Number(row.id), name: row.name, email: row.email, phone: row.phone, loginMethod: row.login_method, role: row.role, status: row.status, createdAt: new Date(row.created_at), updatedAt: new Date(row.updated_at), lastSignedIn: new Date(row.last_signed_in) }; }
function mapKyc(row: Row) { return { id: Number(row.id), userId: Number(row.user_id), status: row.status, documentType: row.document_type, idDocumentKey: row.id_document_key, selfieKey: row.selfie_key, idDocumentSha256: row.id_document_sha256, selfieSha256: row.selfie_sha256, rejectionReason: row.rejection_reason, submittedAt: new Date(row.submitted_at), reviewedAt: row.reviewed_at ? new Date(row.reviewed_at) : null, reviewedBy: row.reviewed_by == null ? null : Number(row.reviewed_by), expiresAt: row.expires_at ? new Date(row.expires_at) : null, createdAt: new Date(row.created_at), updatedAt: new Date(row.updated_at) }; }
function mapAudit(row: Row) { return { id: Number(row.id), adminUserId: Number(row.admin_user_id), action: row.action, resourceType: row.resource_type, resourceId: row.resource_id, reason: row.reason, createdAt: new Date(row.created_at) }; }

export async function listAdminUsers(input: { search?: string; status?: "active" | "blocked"; role?: "user" | "admin"; cursor?: string; limit: number }) {
  const supabase = getSupabase(); const cursor = decode(input.cursor); if (input.cursor && !cursor) throw new Error("USER_CURSOR_INVALID");
  let query = supabase.from("users").select("id,name,email,phone,login_method,role,status,created_at,updated_at,last_signed_in").order("id", { ascending: false }).limit(input.limit + 1);
  if (input.status) query = query.eq("status", input.status); if (input.role) query = query.eq("role", input.role); if (cursor) query = query.lt("id", cursor);
  const search = safeSearch(input.search); if (search) query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%,open_id.ilike.%${search}%${/^\d+$/.test(search) ? `,id.eq.${search}` : ""}`);
  const { data, error } = await query; if (error) throw new Error("DATABASE_UNAVAILABLE"); const rows = (data ?? []) as Row[]; const page = rows.slice(0, input.limit); const last = page[page.length - 1];
  return { items: page.map(mapUser), nextCursor: rows.length > input.limit && last ? encode(Number(last.id)) : null };
}
export async function getAdminUserDetail(userId: number, adminUserId: number) {
  const supabase = getSupabase(); const { data: user, error } = await supabase.from("users").select("id,name,email,phone,login_method,role,status,created_at,updated_at,last_signed_in").eq("id", userId).limit(1).maybeSingle();
  if (error) throw new Error("DATABASE_UNAVAILABLE"); if (!user) return undefined;
  const [kycResult, auditResult] = await Promise.all([
    supabase.from("kyc_submissions").select("*").eq("user_id", userId).order("submitted_at", { ascending: false }).limit(5),
    supabase.from("admin_audit_logs").select("*").eq("resource_type", "user").eq("resource_id", String(userId)).order("created_at", { ascending: false }).limit(20),
  ]);
  if (kycResult.error || auditResult.error) throw new Error("DATABASE_UNAVAILABLE");
  const { error: auditInsertError } = await supabase.from("admin_audit_logs").insert({ admin_user_id: adminUserId, action: "user.viewed", resource_type: "user", resource_id: String(userId) });
  if (auditInsertError) throw new Error("DATABASE_UNAVAILABLE");
  return { user: mapUser(user), kyc: (kycResult.data ?? []).map(mapKyc), audit: (auditResult.data ?? []).map(mapAudit) };
}
