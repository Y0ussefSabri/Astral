import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { listAdminCourses } from "@/lib/db";
import { adminLabMode, labEnabled } from "@/lib/lab";

export const runtime = "nodejs";

/**
 * LAB ONLY - vulnerable mode demonstrates broken function-level authorization.
 * A signed-in student can read admin-only course operations only in local vulnerable mode.
 */
export async function GET() {
  if (!labEnabled()) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Login required." }, { status: 401 });
  const mode = adminLabMode();
  if (mode === "secure" && session.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  return NextResponse.json({
    labOnly: true,
    mode,
    authenticatedAs: { id: session.userId, role: session.role },
    courses: listAdminCourses().map((course) => ({ id: course.id, title: course.title, published: course.published }))
  });
}
