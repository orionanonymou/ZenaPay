import { getSupabase } from "./supabase";

export async function recordSecurityAudit(input: {
  eventType: string;
  userId?: number;
  phone?: string;
  requestIp?: string;
  deviceId?: string;
  status: string;
  metadata?: Record<string, unknown>;
}) {
  const phoneMasked = input.phone ? `${input.phone.slice(0, 6)}****${input.phone.slice(-2)}` : null;
  const { error } = await getSupabase().from("security_audit_logs").insert({
    event_type: input.eventType,
    user_id: input.userId ?? null,
    phone_masked: phoneMasked,
    request_ip: input.requestIp ?? null,
    device_id: input.deviceId ?? null,
    status: input.status,
    metadata: input.metadata ?? {},
  });
  if (error) throw new Error("SECURITY_AUDIT_UNAVAILABLE");
}
