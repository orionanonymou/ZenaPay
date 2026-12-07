export type KycNotificationStatus = "approved" | "rejected";

export interface KycNotificationAdapter {
  push(input: { userId: number; status: KycNotificationStatus; reason?: string }): Promise<void>;
  whatsapp(input: { userId: number; status: KycNotificationStatus; reason?: string }): Promise<void>;
}

/**
 * Contrat de production : brancher Firebase Cloud Messaging et l’API WhatsApp
 * Business sans placer de secrets dans l’application mobile.
 */
export const pendingKycNotifications: KycNotificationAdapter = {
  async push() {
    // TODO: FCM/APNs, avec token enregistré côté serveur et retry idempotent.
  },
  async whatsapp() {
    // TODO: WhatsApp Business Cloud API, numéro validé et modèle approuvé.
  },
};

export async function notifyKycStatus(input: { userId: number; status: KycNotificationStatus; reason?: string }) {
  await Promise.all([
    pendingKycNotifications.push(input),
    pendingKycNotifications.whatsapp(input),
  ]);
  return { push: "pending" as const, whatsapp: "pending" as const };
}
