export type CardProduct = "Standard" | "Express";
export type ProviderCard = { providerCardId: string; last4: string; status: "active" | "frozen" };

export interface VirtualCardProvider {
  /** `idempotencyKey` doit être transmis au provider tiers comme Idempotency-Key. */
  createCard(input: { userId: number; product: CardProduct; idempotencyKey: string }): Promise<ProviderCard>;
  topUp(input: { userId: number; providerCardId: string; amountXaf: number; operator: "Airtel Money" | "Moov Money"; idempotencyKey: string }): Promise<{ providerTransactionId: string; status: "pending" | "success" }>;
}

/** Adaptateur de démonstration : remplacer uniquement cette implémentation par ISPayout, KeeCash, Fyatu, Monicard, etc. */
export const demoCardProvider: VirtualCardProvider = {
  async createCard(input) { return { providerCardId: `demo_${input.userId}_${input.idempotencyKey.slice(-12)}`, last4: "4821", status: "active" }; },
  async topUp(input) { return { providerTransactionId: `demo_topup_${input.providerCardId}_${input.idempotencyKey.slice(-12)}`, status: "pending" }; },
};
