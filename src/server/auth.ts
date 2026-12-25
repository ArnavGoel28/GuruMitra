import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { emailEnabled, sendEmail } from "./email";
import { getDb, schema } from "./db";
import { AppError } from "./errors";

const { env } = process;
export const googleEnabled = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);

const https = (host?: string) => (host ? `https://${host}` : undefined);
const site = env.BETTER_AUTH_URL
  ?? https(env.VERCEL_ENV === "production" ? env.VERCEL_PROJECT_PRODUCTION_URL : env.VERCEL_BRANCH_URL ?? env.VERCEL_URL)
  ?? `http://localhost:${env.PORT ?? 3000}`;

async function create() {
  const secret = env.BETTER_AUTH_SECRET ?? (env.NODE_ENV === "production" ? undefined : "development-only-secret-not-for-production");
  if (!secret) throw new AppError(503, "Sign-in isn't set up yet.");
  return betterAuth({
    appName: "GuruMitra",
    baseURL: site,
    secret,
    trustedOrigins: [site, https(env.VERCEL_URL), https(env.VERCEL_BRANCH_URL)].filter((o) => o !== undefined),
    database: drizzleAdapter(await getDb(), { provider: "pg", schema }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 10,
      revokeSessionsOnPasswordReset: true,
      ...(emailEnabled && {
        sendResetPassword: ({ user, url }) =>
          sendEmail(user.email, "Reset your GuruMitra password", `Choose a new password here:\n${url}\n\nIf you didn't ask for this, ignore this email.`),
      }),
    },
    emailVerification: emailEnabled ? {
      sendOnSignUp: true,
      sendVerificationEmail: ({ user, url }) =>
        sendEmail(user.email, "Confirm your GuruMitra email", `Confirm that this address is yours:\n${url}`),
    } : undefined,
    socialProviders: googleEnabled
      ? { google: { clientId: env.GOOGLE_CLIENT_ID!, clientSecret: env.GOOGLE_CLIENT_SECRET!, prompt: "select_account" } }
      : undefined,
    account: { accountLinking: { enabled: true, requireLocalEmailVerified: true }, encryptOAuthTokens: true },
    user: {
      deleteUser: { enabled: true },
      // input: false means none of these can be set through sign-up or profile updates.
      additionalFields: {
        role: { type: "string", required: false, input: false },
        language: { type: "string", required: false, input: false },
        suspended: { type: "boolean", required: false, input: false },
      },
    },
    rateLimit: { enabled: env.NODE_ENV === "production" && !env.DISABLE_AUTH_RATE_LIMIT, storage: "database" },
    advanced: { ipAddress: { ipAddressHeaders: ["x-vercel-forwarded-for", "x-forwarded-for"] } },
    plugins: [nextCookies()],
  });
}

let instance: ReturnType<typeof create> | undefined;
export const getAuth = () => (instance ??= create().catch((error) => { instance = undefined; throw error; }));
