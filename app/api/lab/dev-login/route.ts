import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { getLabAdmin, getLabStudent, labEnabled } from "@/lib/lab";

export const runtime = "nodejs";

/** LAB ONLY - dev login shortcut for coursework, remove before deployment. */
export async function GET(request: Request) {
  if (!labEnabled()) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const as = new URL(request.url).searchParams.get("as");
  if (as !== "studentA" && as !== "studentB" && as !== "admin") {
    return NextResponse.json({ error: "Use ?as=studentA, ?as=studentB, or ?as=admin" }, { status: 400 });
  }
  const user = as === "admin" ? getLabAdmin() : getLabStudent(as);
  await createSession(user);
  return NextResponse.json({ labOnly: true, message: `Signed in as ${user.name}`, user: { id: user.id, name: user.name, role: user.role } });
}
