import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getAdminMetrics } from "@/lib/db";
export const runtime = "nodejs";
export async function GET() {
  const session = await requireRole("ADMIN");
  if (!session) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  return NextResponse.json({ metrics: getAdminMetrics() });
}
