import {
  getSessionCookieName,
  getSessionCookieOptions,
} from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { DEMO_CARD, DEMO_TRANSACTIONS, FAQS, PACKS, TUTORIALS } from "../lib/tchadpay-data";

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

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
