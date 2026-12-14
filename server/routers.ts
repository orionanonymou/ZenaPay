import { currentSessionCookie } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { DEMO_TRANSACTIONS, FAQS, PACKS, TUTORIALS } from "../lib/tchadpay-data";
import { TRPCError } from "@trpc/server";
import { attachAdvancedDocuments, createAdvancedKycSubmission, createKycSubmission, getAdminKycDetail, getKycSubmission, getLatestKyc, listAdminKyc, listKycAudit, listPendingKyc, reviewKyc, addKycViewAudit } from "./kyc-db";
import { storageGetSignedUrl, storagePut } from "./storage";
import { getCardProvider } from "./card-provider";
import { notifyKycStatus } from "./kyc-notifications";
import { sanitizeAndScanKycImage } from "./kyc-security";
import { beginAdminLogin, revokeAdminSession, verifyAdminChallenge } from "./admin-auth";
import { getAdminDashboardActivity, getAdminDashboardSummary } from "./admin-dashboard";
import { getAdminUserDetail, listAdminUsers } from "./admin-users";
import { getAdminCardDetail, listAdminCards } from "./admin-cards";
import { loginWithPin, requestOtp, verifyOtp } from "./otp";
import { getCardTransactionByIdempotency, getUserCardTransaction, getUserVirtualCardByProviderId, getUserVirtualCard, getVirtualCardByCreationRequest, insertCardTransaction, insertVirtualCard, listUserCardTransactions, listUserVirtualCards, setUserVirtualCardStatus } from "./virtual-card-db";
import { assertTopUpRiskLimits } from "./card-risk";
import { recordSecurityAudit } from "./security-audit";
import { consumeStepUp, issueStepUp, setUserPin, type StepUpAction } from "./step-up";
import { acceptTerms, updateUserPreferredLocale, updateUserProfile } from "./db";
import { getActiveCardPlan, getUserKycTier, listActiveCardPlans, listAdminCardPlans, setUserKycTier, upsertCardPlan } from "./card-plans";
import { createPrivateKycSignedUrl, uploadPrivateKycDocument } from "./supabase-storage";
import { getSupabase } from "./supabase";
import { assertRateLimit, requestKey } from "./rate-limit";
import { clearAccessCookie, clearRefreshCookie, getRefreshToken, revokeAllManagedSessions, revokeManagedAccessToken, rotateManagedSession } from "./user-session-store";
import { confirmPinReset, requestPinReset } from "./pin-reset";

const MAX_KYC_BYTES = 8 * 1024 * 1024;
const ALLOWED_KYC_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

function decodeAndValidateKycImage(contentBase64: string, contentType: (typeof ALLOWED_KYC_TYPES)[number]) {
  const normalized = contentBase64.replace(/^data:[^;]+;base64,/, "");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(normalized)) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "DOCUMENT_BASE64_INVALID" });
  }
  const data = Buffer.from(normalized, "base64");
  if (data.length === 0 || data.length > MAX_KYC_BYTES) {
    throw new TRPCError({ code: "PAYLOAD_TOO_LARGE", message: "DOCUMENT_TROP_VOLUMINEUX" });
  }
  const isJpeg = contentType === "image/jpeg" && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
  const isPng = contentType === "image/png" && data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isWebp = contentType === "image/webp" && data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP";
  if (!isJpeg && !isPng && !isWebp) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "DOCUMENT_SIGNATURE_INVALID" });
  }
  return { data };
}

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    lookupPhone: publicProcedure.input(z.object({ phone: z.string().min(8).max(20) })).mutation(async ({ ctx, input }) => { const phone = input.phone.replace(/[\s().-]/g, "").replace(/^235/, "+235"); if (!/^\+235[6-9]\d{7}$/.test(phone)) throw new TRPCError({ code: "BAD_REQUEST", message: "PHONE_CHAD_INVALID" }); await assertRateLimit({ scope: "lookup-phone", key: requestKey(ctx.req.ip, phone), limit: 5, windowMs: 15 * 60_000 }); const { data, error } = await getSupabase().from("users").select("id").eq("phone", phone).limit(1).maybeSingle(); if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "DATABASE_UNAVAILABLE" }); return { registered: Boolean(data) }; }),
    logout: publicProcedure.mutation(async ({ ctx }) => {
      await revokeManagedAccessToken((ctx.req.headers.authorization || ctx.req.headers.Authorization)?.toString().replace(/^Bearer\s+/i, "") || currentSessionCookie(ctx.req));
      clearAccessCookie(ctx.req, ctx.res);
      clearRefreshCookie(ctx.req, ctx.res);
      return {
        success: true,
      } as const;
    }),
    refresh: publicProcedure.mutation(async ({ ctx }) => {
      const refreshToken = getRefreshToken(ctx.req);
      if (!refreshToken) throw new TRPCError({ code: "UNAUTHORIZED", message: "SESSION_REFRESH_REQUIRED" });
      await assertRateLimit({ scope: "session-refresh", key: requestKey(ctx.req.ip, String(ctx.req.headers["x-device-id"] ?? "")), limit: 12, windowMs: 15 * 60_000 });
      try { return await rotateManagedSession({ refreshToken, deviceId: String(ctx.req.headers["x-device-id"] ?? ""), req: ctx.req, res: ctx.res }); } catch { clearRefreshCookie(ctx.req, ctx.res); throw new TRPCError({ code: "UNAUTHORIZED", message: "SESSION_REFRESH_INVALID" }); }
    }),
    requestPinReset: publicProcedure.input(z.object({ phone: z.string().min(8).max(20), locale: z.enum(["fr", "ar"]).optional() })).mutation(async ({ ctx, input }) => {
      await assertRateLimit({ scope: "pin-reset-request", key: requestKey(ctx.req.ip, input.phone), limit: 3, windowMs: 15 * 60_000 });
      try { return await requestPinReset({ phone: input.phone, locale: input.locale, req: ctx.req }); } catch (error) {
        const message = error instanceof Error ? error.message : "PIN_RESET_REQUEST_FAILED";
        const code = message === "PHONE_CHAD_INVALID" ? "BAD_REQUEST" : message === "PIN_RESET_COOLDOWN" || message === "OTP_RATE_LIMITED" ? "TOO_MANY_REQUESTS" : message === "OTP_DELIVERY_NOT_CONFIGURED" || message === "OTP_DELIVERY_FAILED" ? "PRECONDITION_FAILED" : "INTERNAL_SERVER_ERROR";
        throw new TRPCError({ code, message });
      }
    }),
    confirmPinReset: publicProcedure.input(z.object({ challengeId: z.string().uuid(), code: z.string().regex(/^\d{6}$/), newPin: z.string().regex(/^\d{4}$/), confirmPin: z.string().regex(/^\d{4}$/) })).mutation(async ({ ctx, input }) => {
      if (input.newPin !== input.confirmPin) throw new TRPCError({ code: "BAD_REQUEST", message: "PIN_CONFIRMATION_MISMATCH" });
      await assertRateLimit({ scope: "pin-reset-confirm", key: requestKey(ctx.req.ip, input.challengeId), limit: 8, windowMs: 15 * 60_000 });
      try { return await confirmPinReset({ challengeId: input.challengeId, code: input.code, newPin: input.newPin, req: ctx.req, res: ctx.res }); } catch (error) {
        const message = error instanceof Error ? error.message : "PIN_RESET_INVALID";
        const code = message === "PIN_RESET_INVALID" || message === "PIN_RESET_EXPIRED" || message === "PIN_RESET_LOCKED" ? "UNAUTHORIZED" : message === "PIN_RESET_USER_UNAVAILABLE" ? "FORBIDDEN" : "INTERNAL_SERVER_ERROR";
        throw new TRPCError({ code, message });
      }
    }),
    revokeAll: protectedProcedure.mutation(async ({ ctx }) => { await revokeAllManagedSessions(ctx.user.openId); clearAccessCookie(ctx.req, ctx.res); clearRefreshCookie(ctx.req, ctx.res); return { success: true as const }; }),
    loginPin: publicProcedure.input(z.object({ phone: z.string().min(8).max(20), pin: z.string().regex(/^\d{4}$/) })).mutation(async ({ ctx, input }) => { await assertRateLimit({ scope: "login-pin", key: requestKey(ctx.req.ip), limit: 5, windowMs: 15 * 60_000 }); try { return await loginWithPin(input.phone, input.pin, ctx.req, ctx.res); } catch (error) { const message = error instanceof Error ? error.message : "PIN_LOGIN_INVALID"; if (message === "PIN_LOGIN_INVALID") throw new TRPCError({ code: "UNAUTHORIZED", message }); throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message }); } }),
  }),
  otp: router({
    request: publicProcedure.input(z.object({ phone: z.string().min(8).max(20), deviceId: z.string().max(128).optional(), locale: z.enum(["fr", "ar"]).optional() })).mutation(async ({ ctx, input }) => {
      if (input.deviceId) ctx.req.headers["x-device-id"] = input.deviceId;
      await assertRateLimit({ scope: "otp-request", key: requestKey(ctx.req.ip, input.phone), limit: 5, windowMs: 15 * 60_000 });
      try { return await requestOtp(input.phone, ctx.req, input.locale); } catch (error) {
        const message = error instanceof Error ? error.message : "OTP_REQUEST_FAILED";
        const code = message === "OTP_RATE_LIMITED" || message === "OTP_COOLDOWN" ? "TOO_MANY_REQUESTS" : message === "PHONE_CHAD_INVALID" ? "BAD_REQUEST" : message === "OTP_DELIVERY_NOT_CONFIGURED" ? "PRECONDITION_FAILED" : "INTERNAL_SERVER_ERROR";
        throw new TRPCError({ code, message });
      }
    }),
    verify: publicProcedure.input(z.object({ phone: z.string().min(8).max(20), code: z.string().regex(/^\d{6}$/) })).mutation(async ({ ctx, input }) => {
      await assertRateLimit({ scope: "otp-verify", key: requestKey(ctx.req.ip, input.phone), limit: 8, windowMs: 15 * 60_000 });
      try { return await verifyOtp(input.phone, input.code, ctx.req, ctx.res); } catch (error) {
        const message = error instanceof Error ? error.message : "OTP_VERIFY_FAILED";
        const code = message === "OTP_INVALID" || message === "OTP_EXPIRED" || message === "OTP_LOCKED" ? "UNAUTHORIZED" : message === "PHONE_CHAD_INVALID" ? "BAD_REQUEST" : "INTERNAL_SERVER_ERROR";
        throw new TRPCError({ code, message });
      }
    }),
  }),
  profile: router({
    acceptTerms: protectedProcedure.mutation(({ ctx }) => acceptTerms(ctx.user.id)),
    setLocale: protectedProcedure.input(z.object({ locale: z.enum(["fr", "ar"]) })).mutation(({ ctx, input }) => updateUserPreferredLocale(ctx.user.id, input.locale)),
    update: protectedProcedure.input(z.object({ name: z.string().trim().min(2).max(120), email: z.string().trim().email().max(320).optional() })).mutation(({ ctx, input }) => updateUserProfile(ctx.user.id, input)),
    uploadAvatar: protectedProcedure.input(z.object({ contentBase64: z.string().min(10).max(12_000_000), contentType: z.enum(ALLOWED_KYC_TYPES) })).mutation(async ({ ctx, input }) => { await assertRateLimit({ scope: "avatar-upload", key: requestKey(ctx.req.ip, String(ctx.user.id)), limit: 12, windowMs: 60 * 60_000 });
      const validated = decodeAndValidateKycImage(input.contentBase64, input.contentType); const sanitized = await sanitizeAndScanKycImage(validated.data, input.contentType); const stored = await storagePut(`private/profile/${ctx.user.id}/avatar`, sanitized.data, sanitized.contentType); return updateUserProfile(ctx.user.id, { name: ctx.user.name ?? "Utilisateur", avatarKey: stored.key }); }),
  }),
  adminAuth: router({
    me: publicProcedure.query(({ ctx }) => (ctx.adminSession && ctx.user?.role === "admin" ? ctx.user : null)),
    login: publicProcedure.input(z.object({ email: z.string().email().max(320), password: z.string().min(1).max(200) })).mutation(async ({ ctx, input }) => {
      await assertRateLimit({ scope: "admin-login", key: requestKey(ctx.req.ip, input.email.toLowerCase()), limit: 5, windowMs: 15 * 60_000 });
      try {
        return await beginAdminLogin(input.email, input.password, ctx.req, ctx.res);
      } catch (error) {
        const message = error instanceof Error ? error.message : "ADMIN_LOGIN_INVALID";
        if (message === "ADMIN_AUTH_UNAVAILABLE") throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Authentification administrateur indisponible" });
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Identifiants administrateur invalides" });
      }
    }),
    verify2fa: publicProcedure.input(z.object({ code: z.string().regex(/^\d{6}$/) })).mutation(async ({ ctx, input }) => {
      await assertRateLimit({ scope: "admin-2fa", key: requestKey(ctx.req.ip), limit: 6, windowMs: 15 * 60_000 });
      try {
        return await verifyAdminChallenge(input.code, ctx.req, ctx.res);
      } catch {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Code 2FA invalide ou expiré" });
      }
    }),
    logout: publicProcedure.mutation(async ({ ctx }) => {
      await revokeAdminSession(ctx.req, ctx.res);
      return { success: true as const };
    }),
  }),
  security: router({
    setPin: protectedProcedure.input(z.object({ pin: z.string().regex(/^\d{4}$/), currentPin: z.string().regex(/^\d{4}$/).optional() })).mutation(async ({ ctx, input }) => { try { return await setUserPin(ctx.user.id, input.pin, input.currentPin); } catch (error) { if (error instanceof Error && error.message === "CURRENT_PIN_REQUIRED") throw new TRPCError({ code: "FORBIDDEN", message: error.message }); throw error; } }),
    stepUp: protectedProcedure.input(z.object({ action: z.enum(["create_card", "top_up", "reveal_card", "change_phone"]), pin: z.string().regex(/^\d{4}$/) })).mutation(({ ctx, input }) => issueStepUp({ userId: ctx.user.id, action: input.action as StepUpAction, pin: input.pin, method: "pin", requestIp: ctx.req.ip, deviceId: String(ctx.req.headers["x-device-id"] ?? "").slice(0, 128) || undefined })),
  }),

  adminDashboard: router({
    summary: adminProcedure.query(() => getAdminDashboardSummary()),
    activity: adminProcedure.query(() => getAdminDashboardActivity()),
  }),

  adminUsers: router({
    list: adminProcedure.input(z.object({ search: z.string().max(120).optional(), status: z.enum(["active", "blocked"]).optional(), role: z.enum(["user", "admin"]).optional(), cursor: z.string().max(100).optional(), limit: z.number().int().min(1).max(50).default(20) })).query(async ({ input }) => {
      try { return await listAdminUsers(input); } catch (error) { if (error instanceof Error && error.message === "USER_CURSOR_INVALID") throw new TRPCError({ code: "BAD_REQUEST", message: "Curseur utilisateur invalide" }); throw error; }
    }),
    detail: adminProcedure.input(z.object({ userId: z.number().int().positive() })).query(({ ctx, input }) => getAdminUserDetail(input.userId, ctx.user.id)),
  }),
  adminCards: router({
    list: adminProcedure.input(z.object({ search: z.string().max(120).optional(), status: z.enum(["active", "frozen", "suspended", "revoked"]).optional(), provider: z.string().max(80).optional(), userId: z.number().int().positive().optional(), cursor: z.string().max(100).optional(), limit: z.number().int().min(1).max(50).default(20) })).query(async ({ input }) => {
      try { return await listAdminCards(input); } catch (error) { if (error instanceof Error && error.message === "CARD_CURSOR_INVALID") throw new TRPCError({ code: "BAD_REQUEST", message: "Curseur carte invalide" }); throw error; }
    }),
    detail: adminProcedure.input(z.object({ cardId: z.number().int().positive() })).query(({ ctx, input }) => getAdminCardDetail(input.cardId, ctx.user.id)),
  }),
  cardPlans: router({
    list: protectedProcedure.query(() => listActiveCardPlans()),
    adminList: adminProcedure.query(() => listAdminCardPlans()),
    adminUpsert: adminProcedure.input(z.object({ id: z.number().int().positive().optional(), product: z.enum(["Express", "Standard"]), durationMonths: z.union([z.literal(1), z.literal(3)]), issuanceFeeXaf: z.number().int().nonnegative(), monthlyTopupLimitXaf: z.number().int().positive(), depositLimitXaf: z.number().int().positive(), description: z.string().trim().min(10).max(500), descriptionFr: z.string().trim().min(10).max(500).optional(), descriptionAr: z.string().trim().min(10).max(500).optional(), active: z.boolean() })).mutation(async ({ ctx, input }) => { const before = input.id ? (await listAdminCardPlans()).find((plan) => plan.id === input.id) ?? null : null; const after = await upsertCardPlan(input); await recordSecurityAudit({ eventType: "admin.card_plan_changed", userId: ctx.user.id, requestIp: ctx.req.ip, status: "accepted", metadata: { planId: after.id, before, after } }); return after; }),
  }),

  cards: router({
    list: protectedProcedure.query(({ ctx }) => listUserVirtualCards(ctx.user.id)),
    creationQuote: publicProcedure.input(z.object({ type: z.enum(["Standard", "Express"]) })).query(({ input }) => ({
      type: input.type,
      fee: input.type === "Standard" ? 1200 : 800,
      currency: "XAF",
    })),
    secureDetails: protectedProcedure.input(z.object({ cardId: z.string(), stepUpToken: z.string().min(20) })).query(async ({ ctx, input }) => { await consumeStepUp({ userId: ctx.user.id, action: "reveal_card", token: input.stepUpToken }); return { cardId: input.cardId, sensitiveDataAvailable: false, message: "Les données sensibles seront fournies par le provider de cartes sécurisé." }; }),
    my: protectedProcedure.query(({ ctx }) => listUserVirtualCards(ctx.user.id)),
    transactions: protectedProcedure.input(z.object({ virtualCardId: z.number().int().positive().optional() }).optional()).query(({ ctx, input }) => listUserCardTransactions(ctx.user.id, input?.virtualCardId)),
    transaction: protectedProcedure.input(z.object({ transactionId: z.number().int().positive() })).query(({ ctx, input }) => getUserCardTransaction(ctx.user.id, input.transactionId)),
    setStatus: protectedProcedure.input(z.object({ cardId: z.number().int().positive(), status: z.enum(["active", "frozen"]) })).mutation(async ({ ctx, input }) => { const current = await getUserVirtualCard(ctx.user.id, input.cardId); if (!current) throw new TRPCError({ code: "NOT_FOUND", message: "CARD_NOT_FOUND" }); const updated = await setUserVirtualCardStatus(ctx.user.id, input.cardId, input.status); await recordSecurityAudit({ eventType: input.status === "frozen" ? "card.frozen" : "card.unfrozen", userId: ctx.user.id, requestIp: ctx.req.ip, deviceId: String(ctx.req.headers["x-device-id"] ?? "").slice(0, 128) || undefined, status: "accepted", metadata: { virtualCardId: input.cardId, previousStatus: current.status, status: input.status } }); return updated; }),
    create: protectedProcedure.input(z.object({ type: z.enum(["Standard", "Express"]), idempotencyKey: z.string().trim().min(8).max(100), stepUpToken: z.string().min(20) })).mutation(async ({ ctx, input }) => {
      const kyc = await getLatestKyc(ctx.user.id);
      if (kyc?.status !== "approved" || (await getUserKycTier(ctx.user.id)) !== "verified") throw new TRPCError({ code: "FORBIDDEN", message: "KYC_VERIFIED_REQUIRED" });
      await assertRateLimit({ scope: "card-create", key: requestKey(ctx.req.ip, String(ctx.user.id)), limit: 5, windowMs: 60 * 60_000 });
      const plan = await getActiveCardPlan(input.type);
      if (!plan) throw new TRPCError({ code: "PRECONDITION_FAILED", message: "CARD_PLAN_UNAVAILABLE" });
      const idempotencyKey = input.idempotencyKey;
      const existing = await getVirtualCardByCreationRequest(ctx.user.id, idempotencyKey);
      if (existing) return existing;
      await consumeStepUp({ userId: ctx.user.id, action: "create_card", token: input.stepUpToken });

      let providerCard;
      try {
        providerCard = await getCardProvider().createCard({ userId: ctx.user.id, product: input.type, idempotencyKey });
      } catch {
        throw new TRPCError({ code: "BAD_GATEWAY", message: "CARD_PROVIDER_UNAVAILABLE" });
      }
      if (!/^\d{4}$/.test(providerCard.last4)) throw new TRPCError({ code: "BAD_GATEWAY", message: "CARD_PROVIDER_RESPONSE_INVALID" });
      const createdCard = await insertVirtualCard({
        userId: ctx.user.id,
        creationRequestId: idempotencyKey,
        provider: process.env.CARD_PROVIDER_NAME ?? "unconfigured",
        providerCardId: providerCard.providerCardId,
        product: input.type,
        cardPlanId: plan.id,
        status: providerCard.status,
        last4: providerCard.last4,
        balanceXaf: 0,
        currency: "XAF",
      });
      await recordSecurityAudit({ eventType: "card.created", userId: ctx.user.id, requestIp: ctx.req.ip, deviceId: String(ctx.req.headers["x-device-id"] ?? "").slice(0, 128) || undefined, status: "accepted", metadata: { virtualCardId: createdCard.id, provider: process.env.CARD_PROVIDER_NAME ?? "unconfigured", product: input.type } });
      return createdCard;
    }),
    topUp: protectedProcedure.input(z.object({ providerCardId: z.string().trim().min(1).max(255), amountXaf: z.number().int().min(1000).max(5_000_000), operator: z.enum(["Airtel Money", "Moov Money"]), idempotencyKey: z.string().trim().min(8).max(100), stepUpToken: z.string().min(20) })).mutation(async ({ ctx, input }) => {
      const kyc = await getLatestKyc(ctx.user.id);
      if (kyc?.status !== "approved" || (await getUserKycTier(ctx.user.id)) !== "verified") throw new TRPCError({ code: "FORBIDDEN", message: "KYC_VERIFIED_REQUIRED" });
      await assertRateLimit({ scope: "card-topup", key: requestKey(ctx.req.ip, String(ctx.user.id)), limit: 10, windowMs: 60 * 60_000 });
      const providerName = process.env.CARD_PROVIDER_NAME ?? "unconfigured";
      const card = await getUserVirtualCardByProviderId(ctx.user.id, providerName, input.providerCardId);
      if (!card) throw new TRPCError({ code: "NOT_FOUND", message: "CARD_NOT_FOUND" });
      if (card.status !== "active") throw new TRPCError({ code: "CONFLICT", message: "CARD_NOT_ACTIVE" });
      const idempotencyKey = input.idempotencyKey;
      const existing = await getCardTransactionByIdempotency(ctx.user.id, idempotencyKey);
      if (existing) return existing;
      await consumeStepUp({ userId: ctx.user.id, action: "top_up", token: input.stepUpToken });
      try {
        await assertTopUpRiskLimits({ userId: ctx.user.id, virtualCardId: card.id, amountXaf: input.amountXaf, requestIp: ctx.req.ip, deviceId: String(ctx.req.headers["x-device-id"] ?? "").slice(0, 128) || undefined });
      } catch (error) {
        const message = error instanceof Error ? error.message : "CARD_RISK_BLOCKED";
        if (message === "CARD_DAILY_LIMIT_REACHED" || message === "CARD_MONTHLY_LIMIT_REACHED") throw new TRPCError({ code: "FORBIDDEN", message });
        if (message === "CARD_TESTING_BLOCKED") throw new TRPCError({ code: "TOO_MANY_REQUESTS", message });
        throw error;
      }
      const feeXaf = Math.round(input.amountXaf * 0.03);
      let providerTransaction;
      try {
        providerTransaction = await getCardProvider().topUp({ userId: ctx.user.id, providerCardId: input.providerCardId, amountXaf: input.amountXaf, operator: input.operator, idempotencyKey });
      } catch {
        throw new TRPCError({ code: "BAD_GATEWAY", message: "CARD_PROVIDER_UNAVAILABLE" });
      }
      if (!providerTransaction.providerTransactionId) throw new TRPCError({ code: "BAD_GATEWAY", message: "CARD_PROVIDER_RESPONSE_INVALID" });
      const transaction = await insertCardTransaction({
        userId: ctx.user.id,
        virtualCardId: card.id,
        type: "topup",
        idempotencyKey,
        providerTransactionId: providerTransaction.providerTransactionId,
        operator: input.operator,
        amountXaf: input.amountXaf,
        feeXaf,
        totalXaf: input.amountXaf + feeXaf,
        status: providerTransaction.status,
        completedAt: providerTransaction.status === "success" ? new Date() : null,
      });
      await recordSecurityAudit({ eventType: "card.topup.created", userId: ctx.user.id, requestIp: ctx.req.ip, deviceId: String(ctx.req.headers["x-device-id"] ?? "").slice(0, 128) || undefined, status: transaction.status, metadata: { virtualCardId: card.id, transactionId: transaction.id, amountXaf: input.amountXaf, operator: input.operator } });
      return transaction;
    }),
  }),
  wallet: router({
    transactions: publicProcedure.query(() => DEMO_TRANSACTIONS),
    topupQuote: publicProcedure.input(z.object({ amount: z.number().int().min(1000), operator: z.enum(["Airtel Money", "Moov Money"]) })).query(({ input }) => ({
      amount: input.amount,
      fee: Math.round(input.amount * 0.03),
      total: Math.round(input.amount * 1.03),
      operator: input.operator,
      status: "quote",
    })),
  }),
  packs: router({
    list: publicProcedure.query(() => PACKS),
    purchaseQuote: publicProcedure.input(z.object({ packId: z.string() })).query(({ input }) => PACKS.find((pack) => pack.id === input.packId) ?? null),
  }),
  tutorials: router({
    list: publicProcedure.query(() => TUTORIALS),
  }),
  support: router({
    faq: publicProcedure.query(() => FAQS),
    report: publicProcedure.input(z.object({ message: z.string().min(5).max(2000) })).mutation(({ input }) => ({
      ticketId: `demo_${Date.now()}`,
      status: "received",
      message: input.message,
    })),
  }),
  kyc: router({
    me: protectedProcedure.query(async ({ ctx }) => { const [submission, kycTier] = await Promise.all([getLatestKyc(ctx.user.id), getUserKycTier(ctx.user.id)]); return submission ? { ...submission, kycTier } : { kycTier }; }),
    uploadDocument: protectedProcedure.input(z.object({ kind: z.enum(["id", "id_back", "selfie"]), contentBase64: z.string().min(10).max(12_000_000), contentType: z.enum(ALLOWED_KYC_TYPES) })).mutation(async ({ ctx, input }) => {
      await assertRateLimit({ scope: "kyc-upload", key: requestKey(ctx.req.ip, String(ctx.user.id)), limit: 12, windowMs: 60 * 60_000 });
      const validated = decodeAndValidateKycImage(input.contentBase64, input.contentType);
      const sanitized = await sanitizeAndScanKycImage(validated.data, input.contentType);
      const result = await storagePut(`private/kyc/${ctx.user.id}/${input.kind}`, sanitized.data, sanitized.contentType);
      return { key: result.key, sha256: sanitized.sha256 };
    }),
    uploadAdvancedDocument: protectedProcedure.input(z.object({ kind: z.enum(["id", "selfie_holding"]), contentBase64: z.string().min(10).max(12_000_000), contentType: z.enum(ALLOWED_KYC_TYPES) })).mutation(async ({ ctx, input }) => { const validated = decodeAndValidateKycImage(input.contentBase64, input.contentType); const sanitized = await sanitizeAndScanKycImage(validated.data, input.contentType); const path = `private/kyc/${ctx.user.id}/advanced/${input.kind}-${crypto.randomUUID()}`; await uploadPrivateKycDocument(path, sanitized.data, sanitized.contentType); return { key: path, sha256: sanitized.sha256 }; }),
    submitAdvanced: protectedProcedure.input(z.object({ idDocumentKey: z.string().min(1), selfieHoldingKey: z.string().min(1), idDocumentSha256: z.string().regex(/^[a-f0-9]{64}$/), selfieHoldingSha256: z.string().regex(/^[a-f0-9]{64}$/) })).mutation(async ({ ctx, input }) => { try { return await createAdvancedKycSubmission({ userId: ctx.user.id, ...input }); } catch (error) { if (error instanceof Error && error.message === "STANDARD_KYC_REQUIRED") throw new TRPCError({ code: "FORBIDDEN", message: error.message }); if (error instanceof Error && error.message === "ADVANCED_KYC_ALREADY_PENDING") throw new TRPCError({ code: "CONFLICT", message: error.message }); throw error; } }),
    attachAdvancedDocuments: protectedProcedure.input(z.object({ submissionId: z.number().int().positive(), idDocumentKey: z.string().min(1), selfieHoldingKey: z.string().min(1), idDocumentSha256: z.string().regex(/^[a-f0-9]{64}$/), selfieHoldingSha256: z.string().regex(/^[a-f0-9]{64}$/) })).mutation(({ ctx, input }) => attachAdvancedDocuments({ submissionId: input.submissionId, userId: ctx.user.id, idDocumentKey: input.idDocumentKey, selfieHoldingKey: input.selfieHoldingKey, idDocumentSha256: input.idDocumentSha256, selfieHoldingSha256: input.selfieHoldingSha256 })),
    submit: protectedProcedure.input(z.object({ documentType: z.enum(["cni", "passport", "driving_license"]), idDocumentKey: z.string().min(1), idDocumentBackKey: z.string().min(1).optional(), selfieKey: z.string().min(1), idDocumentSha256: z.string().regex(/^[a-f0-9]{64}$/), idDocumentBackSha256: z.string().regex(/^[a-f0-9]{64}$/).optional(), selfieSha256: z.string().regex(/^[a-f0-9]{64}$/), firstName: z.string().trim().min(2).max(80), lastName: z.string().trim().min(2).max(80), gender: z.enum(["female", "male", "other"]), dateOfBirth: z.string().date(), placeOfBirth: z.string().trim().min(2).max(120), profession: z.string().trim().min(2).max(120), maritalStatus: z.enum(["single", "married", "divorced", "widowed"]), contactEmail: z.string().trim().email().max(320), addressCity: z.string().trim().min(2).max(120), addressNeighborhood: z.string().trim().min(2).max(120), addressStreet: z.string().trim().min(2).max(160), idIssuedAt: z.string().date(), idNumber: z.string().trim().min(3).max(80), idIssuedBy: z.string().trim().min(2).max(160) })).mutation(async ({ ctx, input }) => { await assertRateLimit({ scope: "kyc-submit", key: requestKey(ctx.req.ip, String(ctx.user.id)), limit: 3, windowMs: 24 * 60 * 60_000 }); const prefix = `private/kyc/${ctx.user.id}/`; if (!input.idDocumentKey.startsWith(prefix) || (input.idDocumentBackKey && !input.idDocumentBackKey.startsWith(prefix)) || !input.selfieKey.startsWith(prefix)) throw new TRPCError({ code: "BAD_REQUEST", message: "DOCUMENT_KEY_INVALID" }); return await createKycSubmission({ userId: ctx.user.id, ...input }); }),
    adminList: adminProcedure.input(z.object({ status: z.enum(["pending", "approved", "rejected"]).optional(), documentType: z.enum(["cni", "passport", "driving_license"]).optional(), search: z.string().max(120).optional(), cursor: z.string().max(512).optional(), limit: z.number().int().min(1).max(50).default(20) })).query(async ({ input }) => {
      try { return await listAdminKyc(input); } catch (error) { if (error instanceof Error && error.message === "KYC_CURSOR_INVALID") throw new TRPCError({ code: "BAD_REQUEST", message: "Curseur de pagination invalide" }); throw error; }
    }),
    adminDetail: adminProcedure.input(z.object({ submissionId: z.number().int().positive() })).query(({ input }) => getAdminKycDetail(input.submissionId)),
    adminAudit: adminProcedure.input(z.object({ submissionId: z.number().int().positive() })).query(({ input }) => listKycAudit(input.submissionId)),
    adminPending: adminProcedure.query(() => listPendingKyc()),
    adminDocumentUrl: adminProcedure.input(z.object({ submissionId: z.number().int().positive(), kind: z.enum(["id", "selfie", "advanced_id", "advanced_selfie_holding"]) })).query(async ({ ctx, input }) => { const submission = await getKycSubmission(input.submissionId); if (!submission) throw new TRPCError({ code: "NOT_FOUND", message: "KYC_NOT_FOUND" }); await addKycViewAudit(input.submissionId, ctx.user.id); const advanced = input.kind.startsWith("advanced"); const key = input.kind === "id" ? submission.idDocumentKey : input.kind === "selfie" ? submission.selfieKey : input.kind === "advanced_id" ? submission.advancedIdDocumentKey : submission.advancedSelfieHoldingKey; if (!key) throw new TRPCError({ code: "NOT_FOUND", message: "KYC_DOCUMENT_NOT_FOUND" }); return { url: advanced ? await createPrivateKycSignedUrl(key, 60) : await storageGetSignedUrl(key, { expiresInSeconds: 60 }) }; }),
    adminReview: adminProcedure.input(z.object({ submissionId: z.number().int(), status: z.enum(["approved", "rejected"]), reason: z.string().max(1000).optional() })).mutation(async ({ ctx, input }) => { if (input.status === "rejected" && (!input.reason || input.reason.trim().length < 5)) throw new TRPCError({ code: "BAD_REQUEST", message: "Motif de rejet obligatoire" }); const detail = await getAdminKycDetail(input.submissionId); if (!detail) throw new TRPCError({ code: "NOT_FOUND", message: "Dossier KYC introuvable" }); const tier = input.status === "rejected" ? "unverified" : "verified"; const userId = await reviewKyc({ submissionId: input.submissionId, status: input.status, reason: input.reason, adminUserId: ctx.user.id }); if (!userId) throw new TRPCError({ code: "NOT_FOUND", message: "Dossier KYC introuvable" }); await setUserKycTier(userId, tier); await recordSecurityAudit({ eventType: `kyc.${input.status}`, userId, requestIp: ctx.req.ip, deviceId: String(ctx.req.headers["x-device-id"] ?? "").slice(0, 128) || undefined, status: "accepted", metadata: { submissionId: input.submissionId, adminUserId: ctx.user.id, kycTier: tier } }); const notification = await notifyKycStatus({ userId, status: input.status, reason: input.reason }); return { ok: true, kycTier: tier, notification }; }),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
