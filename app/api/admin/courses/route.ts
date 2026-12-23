import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { createCourse, listAdminCourses } from "@/lib/db";

export const runtime = "nodejs";
const courseSchema = z.object({
  title: z.string().trim().min(3).max(140),
  instructor: z.string().trim().min(2).max(80),
  category: z.string().trim().min(2).max(60),
  description: z.string().trim().min(10).max(1000),
  priceCents: z.number().int().min(0).max(1000000),
  published: z.boolean()
});

async function guard() {
  return requireRole("ADMIN");
}

export async function GET() {
  if (!await guard()) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  return NextResponse.json({ courses: listAdminCourses() });
}

export async function POST(request: Request) {
  if (!await guard()) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const parsed = courseSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid course details." }, { status: 400 });
  const course = createCourse({ ...parsed.data, price_cents: parsed.data.priceCents, published: parsed.data.published ? 1 : 0 });
  return NextResponse.json({ course }, { status: 201 });
}
