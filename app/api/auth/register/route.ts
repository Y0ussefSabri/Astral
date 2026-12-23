import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createSession } from "@/lib/auth";
import { createStudent, getUserByEmail } from "@/lib/db";

export const runtime = "nodejs";
const registrationSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(128)
});

export async function POST(request: Request) {
  const parsed = registrationSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid name, email, and password of at least 8 characters." }, { status: 400 });
  const { name, email, password } = parsed.data;
  if (getUserByEmail(email)) return NextResponse.json({ error: "An account with that email already exists." }, { status: 409 });
  const user = createStudent(name, email, await bcrypt.hash(password, 12));
  await createSession(user);
  return NextResponse.json({ user: { id: user.id, name: user.name, role: user.role } }, { status: 201 });
}
