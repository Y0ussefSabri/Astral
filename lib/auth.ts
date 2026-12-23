import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { Role } from "@/lib/db";

const COOKIE_NAME = "astral_session";
const secretValue = process.env.AUTH_SECRET || "astral-local-development-secret-change-before-production";
const secret = new TextEncoder().encode(secretValue);

export type Session = { userId: number; role: Role; name: string };

export async function createSession(user: { id: number; role: Role; name: string }) {
  const token = await new SignJWT({ role: user.role, name: user.name })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(user.id))
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(secret);
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8
  });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getSession(): Promise<Session | null> {
  try {
    const token = (await cookies()).get(COOKIE_NAME)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, secret);
    const userId = Number(payload.sub);
    if (!Number.isInteger(userId) || (payload.role !== "STUDENT" && payload.role !== "ADMIN") || typeof payload.name !== "string") return null;
    return { userId, role: payload.role, name: payload.name };
  } catch {
    return null;
  }
}

export async function requireRole(role?: Role) {
  const session = await getSession();
  if (!session || (role && session.role !== role)) return null;
  return session;
}
