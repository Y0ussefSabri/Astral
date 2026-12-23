import { NextResponse } from "next/server";
import { z } from "zod";
import { labEnabled, passwordLabMode } from "@/lib/lab";

export const runtime = "nodejs";

const securePasswordSchema = z.object({ password: z.string().min(8).max(128) });

/**
 * LAB ONLY - demonstrates weak-password acceptance without storing or creating an account.
 * Secure mode matches the minimum-length policy enforced by the real registration endpoint.
 */
export async function POST(request: Request) {
  if (!labEnabled()) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const body = await request.json().catch(() => null);
  const mode = passwordLabMode();
  if (mode === "vulnerable") {
    const password = body && typeof body.password === "string" ? body.password : "";
    if (password.length < 1) return NextResponse.json({ error: "A password value is required." }, { status: 400 });
    return NextResponse.json({ labOnly: true, mode, accepted: true, note: "UNSAFE: any non-empty password is accepted. No account was created." });
  }
  const parsed = securePasswordSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Password must contain 8 to 128 characters.", labOnly: true, mode }, { status: 400 });
  return NextResponse.json({ labOnly: true, mode, accepted: true, note: "Validated without creating an account." });
}
