import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { idorLabMode, labEnabled, seedLabData } from "@/lib/lab";

export const runtime = "nodejs";

/**
 * LAB ONLY - use LAB_IDOR_MODE=vulnerable for the Before Security recording.
 * The default secure mode enforces student ownership for the After Security recording.
 * Delete this route or set LAB_MODE=false before any deployment.
 */
export async function GET(request: Request) {
  if (!labEnabled()) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const session = await requireRole("STUDENT");
  if (!session) return NextResponse.json({ error: "Student login required." }, { status: 401 });
  const { studentAId, studentBId } = seedLabData();
  const requestedUserId = Number(new URL(request.url).searchParams.get("userId"));
  if (!Number.isInteger(requestedUserId) || requestedUserId <= 0) return NextResponse.json({ error: "A userId is required." }, { status: 400 });
  const mode = idorLabMode();
  if (mode === "secure" && requestedUserId !== session.userId) {
    return NextResponse.json({ error: "Forbidden: you can only access your own enrollments." }, { status: 403 });
  }
  // In vulnerable mode only, this trusts the request value instead of session.userId.
  const enrollments = getDb().prepare(`SELECT e.id, e.progress, c.title AS course_title FROM enrollments e
    JOIN courses c ON c.id = e.course_id WHERE e.user_id = ?`).all(requestedUserId);
  return NextResponse.json({ labOnly: true, mode, authenticatedAs: session.userId, requestedUserId, studentAId, studentBId, enrollments });
}
