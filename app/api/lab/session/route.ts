import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getUserById } from "@/lib/db";
import { labEnabled, sessionLabMode } from "@/lib/lab";

export const runtime = "nodejs";

/**
 * LAB ONLY - vulnerable mode trusts X-Lab-User-Id, showing why identity must come from a signed session.
 * Secure mode ignores the header and uses only the verified Astral session cookie.
 */
export async function GET(request: Request) {
  if (!labEnabled()) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const mode = sessionLabMode();
  const headerUserId = Number(request.headers.get("x-lab-user-id"));

  if (mode === "vulnerable" && Number.isInteger(headerUserId) && headerUserId > 0) {
    const impersonated = getUserById(headerUserId);
    if (impersonated) {
      return NextResponse.json({
        labOnly: true,
        mode,
        authenticationSource: "UNSAFE request header",
        authenticatedAs: { id: impersonated.id, name: impersonated.name, role: impersonated.role }
      });
    }
  }

  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Signed session required." }, { status: 401 });
  return NextResponse.json({
    labOnly: true,
    mode,
    authenticationSource: "signed HTTP-only session cookie",
    headerClaimIgnored: Number.isInteger(headerUserId) && headerUserId > 0,
    authenticatedAs: { id: session.userId, name: session.name, role: session.role }
  });
}
