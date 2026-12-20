import { verifyToken } from "@clerk/express";
import { ApiError } from "./records.js";

export const issuer = "https://picked-whale-1785.clerk.accounts.dev";

export function origins() {
  const local = "http://127.0.0.1:3000,http://localhost:3000";
  if (process.env.VERCEL_ENV === "preview") {
    return [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL]
      .filter((host) => /^[a-z0-9-]+\.vercel\.app$/i.test(host || ""))
      .map((host) => "https://" + host);
  }
  return (
    process.env.APP_ORIGINS || (process.env.VERCEL || process.env.NODE_ENV === "production" ? "" : local)
  )
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function authenticate(token: string) {
  const secretKey = process.env.CLERK_SECRET_KEY;
  const authorizedParties = origins();
  if (!secretKey || !authorizedParties.length) throw new ApiError(503, "Clerk configuration is incomplete.");
  return verifySession(token, { secretKey }, authorizedParties);
}

export async function verifySession(
  token: string,
  keys: { secretKey: string } | { jwtKey: string },
  authorizedParties: string[],
) {
  let claims;
  try {
    claims = await verifyToken(token, { ...keys, authorizedParties, issuer, clockSkewInMs: 0 });
  } catch {
    throw new ApiError(401, "Invalid or expired session. Sign in again.");
  }
  if (!claims.sid || !claims.sub || claims.iss !== issuer || !claims.exp || claims.exp <= Date.now() / 1000)
    throw new ApiError(401, "Sign in again.");
  if (claims.role !== "authenticated")
    throw new ApiError(403, "Enable Clerk’s Supabase integration and sign in again.");
  return claims.sub;
}
