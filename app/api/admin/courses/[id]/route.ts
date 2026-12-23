import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { deleteCourse, updateCourse } from "@/lib/db";

export const runtime = "nodejs";
const courseSchema = z.object({ title: z.string().trim().min(3).max(140), instructor: z.string().trim().min(2).max(80), category: z.string().trim().min(2).max(60), description: z.string().trim().min(10).max(1000), priceCents: z.number().int().min(0).max(1000000), published: z.boolean() });
async function idFrom(params: Promise<{ id: string }>) { const { id } = await params; const parsed = Number(id); return Number.isInteger(parsed) && parsed > 0 ? parsed : null; }

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await requireRole("ADMIN")) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const id = await idFrom(params); const parsed = courseSchema.safeParse(await request.json().catch(() => null));
  if (!id || !parsed.success) return NextResponse.json({ error: "Invalid course details." }, { status: 400 });
  const course = updateCourse(id, { ...parsed.data, price_cents: parsed.data.priceCents, published: parsed.data.published ? 1 : 0 });
  return course ? NextResponse.json({ course }) : NextResponse.json({ error: "Course not found." }, { status: 404 });
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await requireRole("ADMIN")) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const id = await idFrom(params);
  if (!id) return NextResponse.json({ error: "Invalid course id." }, { status: 400 });
  return deleteCourse(id) ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Course not found." }, { status: 404 });
}
