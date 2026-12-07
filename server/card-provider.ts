export type CardProduct = "Standard" | "Express";
export type ProviderCard = { providerCardId: string; last4: string; status: "active" | "frozen" };

export interface VirtualCardProvider {
  createCard(input: { userId: number; product: CardProduct }): Promise<ProviderCard>;
  topUp(input: { userId: number; providerCardId: string; amountXaf: number; operator: "Airtel Money" | "Moov Money" }): Promise<{ providerTransactionId: string; status: "pending" | "success" }>;
}

/** Adaptateur de démonstration : remplacer uniquement cette implémentation par ISPayout, KeeCash, Fyatu, Monicard, etc. */
export const demoCardProvider: VirtualCardProvider = {
  async createCard(input) { return { providerCardId: `demo_${input.userId}_${Date.now()}`, last4: "4821", status: "active" }; },
  async topUp(input) { return { providerTransactionId: `demo_topup_${input.providerCardId}_${Date.now()}`, status: "pending" }; },
};
