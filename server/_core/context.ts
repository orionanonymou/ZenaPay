import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { AdminSession, User } from "../../drizzle/schema";
import { sdk } from "./sdk";
import { authenticateAdminRequest } from "../admin-auth";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
  adminSession?: AdminSession | null;
};

export async function createContext(opts: CreateExpressContextOptions): Promise<TrpcContext> {
  let user: User | null = null;
  let adminSession: AdminSession | null = null;

  try {
    const admin = await authenticateAdminRequest(opts.req);
    if (admin) {
      user = admin.user;
      adminSession = admin.session;
    }
  } catch {
    adminSession = null;
  }

  if (!user) {
    try {
      user = await sdk.authenticateRequest(opts.req);
    } catch {
      // Authentication is optional for public procedures.
      user = null;
    }
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
    adminSession,
  };
}
