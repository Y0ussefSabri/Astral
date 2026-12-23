import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { enrollStudent } from "@/lib/db";
export const runtime = "nodejs";
const schema = z.object({ courseId: z.number().int().positive() });
export async function POST(request: Request) {
  const session = await requireRole("STUDENT");
  if (!session) return NextResponse.json({ error: "Student login required." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "A valid course id is required." }, { status: 400 });
  const result = enrollStudent(session.userId, parsed.data.courseId);
  if (result === "COURSE_NOT_FOUND") return NextResponse.json({ error: "Course not found." }, { status: 404 });
  if (result === "ALREADY_ENROLLED") return NextResponse.json({ error: "You are already enrolled in this course." }, { status: 409 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
