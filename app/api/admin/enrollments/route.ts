import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { listEnrollments } from "@/lib/db";
export const runtime = "nodejs";
export async function GET() { if (!await requireRole("ADMIN")) return NextResponse.json({ error: "Admin access required." }, { status: 403 }); return NextResponse.json({ enrollments: listEnrollments() }); }
