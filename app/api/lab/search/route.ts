import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { labEnabled, seedLabData, sqliLabMode } from "@/lib/lab";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!labEnabled()) return NextResponse.json({ error: "Not found" }, { status: 404 });
  seedLabData();
  const query = new URL(request.url).searchParams.get("q") || "";
  const mode = sqliLabMode();
  const db = getDb();

  // LAB ONLY - vulnerable mode exists solely for the Before Security coursework recording.
  // Remove this route or keep LAB_MODE=false before any deployment.
  const courses = mode === "vulnerable"
    ? db.prepare(`SELECT id, title, instructor, category FROM courses WHERE published = 1 AND title LIKE '%${query}%'`).all()
    : db.prepare("SELECT id, title, instructor, category FROM courses WHERE published = 1 AND title LIKE ?").all(`%${query}%`);

  return NextResponse.json({ labOnly: true, mode, query, courses });
}
