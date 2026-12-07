import {
  getSessionCookieName,
  getSessionCookieOptions,
} from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { DEMO_CARD, DEMO_TRANSACTIONS, FAQS, PACKS, TUTORIALS } from "../lib/tchadpay-data";
import { TRPCError } from "@trpc/server";
import { createKycSubmission, getLatestKyc, listPendingKyc, reviewKyc, addKycViewAudit } from "./kyc-db";
import { storageGetSignedUrl, storagePut } from "./storage";
import { demoCardProvider } from "./card-provider";
import { notifyKycStatus } from "./kyc-notifications";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(getSessionCookieName(ctx.req), {
        ...cookieOptions,
        maxAge: -1,
      });
      return {
        success: true,
      } as const;
    }),
  }),

  // Prototype contracts: replace fixture resolvers with provider/database adapters in production.
  cards: router({
    list: publicProcedure.query(() => [DEMO_CARD]),
    creationQuote: publicProcedure.input(z.object({ type: z.enum(["Standard", "Express"]) })).query(({ input }) => ({
      type: input.type,
      fee: input.type === "Standard" ? 1200 : 800,
      currency: "XAF",
    })),
    secureDetails: publicProcedure.input(z.object({ cardId: z.string() })).query(({ input }) => ({
      cardId: input.cardId,
      maskedNumber: "•••• •••• •••• 4821",
      expiresAt: "09/28",
      sensitiveDataAvailable: true,
    })),
    create: protectedProcedure.input(z.object({ type: z.enum(["Standard", "Express"]) })).mutation(async ({ ctx, input }) => {
      const kyc = await getLatestKyc(ctx.user.id);
      if (kyc?.status !== "approved") throw new TRPCError({ code: "FORBIDDEN", message: "KYC_APPROVAL_REQUIRED" });
      return demoCardProvider.createCard({ userId: ctx.user.id, product: input.type });
    }),
    topUp: protectedProcedure.input(z.object({ providerCardId: z.string(), amountXaf: z.number().int().min(1000), operator: z.enum(["Airtel Money", "Moov Money"]) })).mutation(async ({ ctx, input }) => {
      const kyc = await getLatestKyc(ctx.user.id);
      if (kyc?.status !== "approved") throw new TRPCError({ code: "FORBIDDEN", message: "KYC_APPROVAL_REQUIRED" });
      return demoCardProvider.topUp({ userId: ctx.user.id, ...input });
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
    me: protectedProcedure.query(({ ctx }) => getLatestKyc(ctx.user.id)),
    uploadDocument: protectedProcedure.input(z.object({ kind: z.enum(["id", "selfie"]), contentBase64: z.string().min(10), contentType: z.enum(["image/jpeg", "image/png", "image/webp"]) })).mutation(async ({ ctx, input }) => {
      const data = Buffer.from(input.contentBase64.replace(/^data:[^;]+;base64,/, ""), "base64");
      if (data.byteLength > 8 * 1024 * 1024) throw new TRPCError({ code: "PAYLOAD_TOO_LARGE", message: "Document trop volumineux" });
      const result = await storagePut(`private/kyc/${ctx.user.id}/${input.kind}`, data, input.contentType);
      return { key: result.key };
    }),
    submit: protectedProcedure.input(z.object({ documentType: z.enum(["cni", "passport", "driving_license"]), idDocumentKey: z.string().min(1), selfieKey: z.string().min(1) })).mutation(({ ctx, input }) => createKycSubmission({ userId: ctx.user.id, ...input })),
    adminPending: adminProcedure.query(() => listPendingKyc()),
    adminDocumentUrl: adminProcedure.input(z.object({ submissionId: z.number().int(), kind: z.enum(["id", "selfie"]), key: z.string().min(1) })).query(async ({ ctx, input }) => { await addKycViewAudit(input.submissionId, ctx.user.id); return { url: await storageGetSignedUrl(input.key) }; }),
    adminReview: adminProcedure.input(z.object({ submissionId: z.number().int(), status: z.enum(["approved", "rejected"]), reason: z.string().optional() })).mutation(async ({ ctx, input }) => { if (input.status === "rejected" && (!input.reason || input.reason.trim().length < 5)) throw new TRPCError({ code: "BAD_REQUEST", message: "Motif de rejet obligatoire" }); const userId = await reviewKyc({ ...input, adminUserId: ctx.user.id }); if (!userId) throw new TRPCError({ code: "NOT_FOUND", message: "Dossier KYC introuvable" }); const notification = await notifyKycStatus({ userId, status: input.status, reason: input.reason }); return { ok: true, notification }; }),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
