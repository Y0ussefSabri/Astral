import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { getLabStudent, labEnabled } from "@/lib/lab";

export const runtime = "nodejs";

/** LAB ONLY - dev login shortcut for coursework, remove before deployment. */
export async function GET(request: Request) {
  if (!labEnabled()) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const as = new URL(request.url).searchParams.get("as");
  if (as !== "studentA" && as !== "studentB") {
    return NextResponse.json({ error: "Use ?as=studentA or ?as=studentB" }, { status: 400 });
  }
  const student = getLabStudent(as);
  await createSession(student);
  return NextResponse.json({ labOnly: true, message: `Signed in as ${student.name}`, user: { id: student.id, name: student.name, role: student.role } });
}
