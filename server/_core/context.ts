import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { sdk } from "./sdk";
import { COOKIE_NAME } from "@shared/const";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

const DEV_USER: User = {
  id: 1,
  openId: "dev-user-123",
  name: "Admin Local",
  email: "admin@local.dev",
  loginMethod: "dev",
  role: "admin",
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  try {
    const result = await sdk.authenticateRequest(opts.req);
    // If it's the dev user but DB is unavailable, return mock user
    if (result && result.openId === "dev-user-123") {
      user = { ...DEV_USER, ...result } as User;
    } else {
      user = result;
    }
  } catch (error: any) {
    // If session exists but DB is not available, try to decode session manually
    try {
      const cookies = opts.req.headers.cookie || "";
      const match = cookies.match(new RegExp(`${COOKIE_NAME}=([^;]+)`));
      if (match) {
        const session = await sdk.verifySession(decodeURIComponent(match[1]));
        if (session && session.openId === "dev-user-123") {
          user = DEV_USER;
        }
      }
    } catch {
      user = null;
    }
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
