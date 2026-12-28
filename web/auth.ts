// Sign-in on Cloudflare with Google or an ITB Microsoft account. There are no passwords here: Google and Microsoft check who someone is.
// A provider is on once both its secrets are set (see README). With none, the app asks for a name only, as on the PC.
import { betterAuth } from "better-auth";

export interface Env {
  DB: any; BASE_URL: string; MICROSOFT_TENANT: string;
  AUTH_SECRET?: string;
  /** Account ids (user.id) that may open the admin page, separated by commas. */
  ADMINS?: string;
  GOOGLE_CLIENT_ID?: string; GOOGLE_CLIENT_SECRET?: string;
  MICROSOFT_CLIENT_ID?: string; MICROSOFT_CLIENT_SECRET?: string;
}
function validBaseUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    if ((u.protocol !== "https:" && u.protocol !== "http:") || u.username || u.password) return null;
    return u.origin;
  } catch { return null; }
}
const cleanUserName = (raw: unknown) =>
  String(raw ?? "").replace(/[\p{Cc}\p{Cf}]/gu, "").trim().slice(0, 100) || "Tanpa nama";
export function providers(env: Env): string[] {
  if ((env.AUTH_SECRET?.trim().length ?? 0) < 32 || !validBaseUrl(env.BASE_URL)) return [];
  return [...(env.MICROSOFT_CLIENT_ID && env.MICROSOFT_CLIENT_SECRET && env.MICROSOFT_TENANT ? ["microsoft"] : []), ...(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET ? ["google"] : [])];
}
const common = { prompt: "select_account" as const, disableIdTokenSignIn: true }; // always asks which account: phones and lab PCs are shared
const stripTokens = async (a: any) => ({ data: { ...a, accessToken: null, refreshToken: null, idToken: null, accessTokenExpiresAt: null, refreshTokenExpiresAt: null } });
const stripClientMeta = async (s: any) => ({ data: { ...s, ipAddress: null, userAgent: null } });

function build(env: Env) {
  const on = providers(env), baseURL = validBaseUrl(env.BASE_URL)!;
  return betterAuth({
    baseURL, // fixed, never taken from the request
    basePath: "/api/auth",
    secret: env.AUTH_SECRET!,
    trustedOrigins: [baseURL],
    database: env.DB,
    onAPIError: { errorURL: `${baseURL}/?gagal` }, // expired or broken sign-ins: back to the start screen
    telemetry: { enabled: false },
    socialProviders: {
      ...(on.includes("google") ? { google: {
        ...common, clientId: env.GOOGLE_CLIENT_ID!, clientSecret: env.GOOGLE_CLIENT_SECRET!, includeGrantedScopes: false,
        mapProfileToUser: (p: any) => {
          if (p?.email_verified === false) throw new Error("unverified email");
          return { name: cleanUserName(p?.name || p?.email), image: undefined };
        },
      } } : {}),
      ...(on.includes("microsoft") ? { microsoft: {
        ...common, clientId: env.MICROSOFT_CLIENT_ID!, clientSecret: env.MICROSOFT_CLIENT_SECRET!, tenantId: env.MICROSOFT_TENANT,
        disableDefaultScope: true, scope: ["openid", "profile"], disableProfilePhoto: true, // only who they are: nothing that needs ITB's IT department to approve
        mapProfileToUser: (p: any) => {
          if (p.tid !== env.MICROSOFT_TENANT) throw new Error("not an ITB account");
          if (typeof p.oid !== "string" || !p.oid.trim()) throw new Error("missing oid");
          // the account name is unique within ITB; the email claim is optional and not checked by Microsoft. Neither identifies the account: `oid` does.
          return { name: cleanUserName(p.name || p.preferred_username), email: String(p.preferred_username || p.email || `${p.oid}@tanpa-email.invalid`).toLowerCase(), emailVerified: false, image: undefined };
        },
      } } : {}),
    },
    account: {
      // the same email at Google and Microsoft is not proof of the same person
      accountLinking: { enabled: false, disableImplicitLinking: true },
      updateAccountOnSignIn: false,
    },
    // Google's and Microsoft's own tokens are of no use after sign-in, so they are never stored
    databaseHooks: {
      account: { create: { before: stripTokens }, update: { before: stripTokens } },
      session: { create: { before: stripClientMeta }, update: { before: stripClientMeta } }, // nor where people sign in from
    },
    session: { expiresIn: 60 * 60 * 24 * 30, updateAge: 60 * 60 * 24, cookieCache: { enabled: true, maxAge: 300 } },
    // a whole class can share one address, so the usual 3 sign-ins per 10 s would lock people out
    rateLimit: { enabled: true, window: 10, max: 300, customRules: { "/sign-in/social": { window: 10, max: 150 } } },
    advanced: { useSecureCookies: baseURL.startsWith("https:"), ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },
  });
}
let made: { env: Env; auth: ReturnType<typeof build> } | undefined;
export const authFor = (env: Env) => { if (!providers(env).length) return null; if (made?.env !== env) made = { env, auth: build(env) }; return made!.auth; };

/** The only parts of the library that are reachable from outside. */
const OPEN = new Set(["POST /api/auth/sign-in/social", "GET /api/auth/callback/google", "GET /api/auth/callback/microsoft", "POST /api/auth/sign-out"]);
export const isOpen = (method: string, path: string) => OPEN.has(`${method} ${path}`);
