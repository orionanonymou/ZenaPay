export type CardProduct = "Standard" | "Express";
export type ProviderCard = { providerCardId: string; last4: string; status: "active" | "frozen" };

export interface VirtualCardProvider {
  createCard(input: { userId: number; product: CardProduct; idempotencyKey: string }): Promise<ProviderCard>;
  topUp(input: { userId: number; providerCardId: string; amountXaf: number; operator: "Airtel Money" | "Moov Money"; idempotencyKey: string }): Promise<{ providerTransactionId: string; status: "pending" | "success" }>;
}

/** Fail closed until a reviewed provider adapter is configured. The old demo adapter is intentionally removed. */
export function getCardProvider(): VirtualCardProvider {
  throw new Error("CARD_PROVIDER_NOT_CONFIGURED");
}
