// Unsafe Route
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { labEnabled, seedLabData } from "@/lib/lab";

export const runtime = "nodejs";


export async function GET(request: Request) {
  if (!labEnabled()) return NextResponse.json({ error: "Not found" }, { status: 404 });
  seedLabData();
  const query = new URL(request.url).searchParams.get("q") || "";
  const statement = `SELECT id, title, instructor, category FROM courses WHERE published = 1 AND title LIKE '%${query}%'`;
  const courses = getDb().prepare(statement).all();
  return NextResponse.json({ labOnly: true, query, courses });
}
