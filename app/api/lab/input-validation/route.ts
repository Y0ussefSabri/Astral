import { NextResponse } from "next/server";
import { z } from "zod";
import { inputLabMode, labEnabled } from "@/lib/lab";

export const runtime = "nodejs";

const secureInputSchema = z.object({
  courseId: z.number().int().positive(),
  progress: z.number().int().min(0).max(100)
});

/**
 * LAB ONLY - vulnerable mode accepts malformed enrollment-shaped input but never writes to the database.
 * Secure mode rejects malformed values using the same validation approach as the real APIs.
 */
export async function POST(request: Request) {
  if (!labEnabled()) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const body = await request.json().catch(() => null);
  const mode = inputLabMode();
  if (mode === "vulnerable") {
    return NextResponse.json({ labOnly: true, mode, accepted: true, received: body, note: "UNSAFE: payload accepted without validation. No database write occurred." });
  }
  const parsed = secureInputSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "courseId must be positive and progress must be 0 to 100.", labOnly: true, mode }, { status: 400 });
  return NextResponse.json({ labOnly: true, mode, accepted: true, validated: parsed.data, note: "Validated without a database write." });
}
