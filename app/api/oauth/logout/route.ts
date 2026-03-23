import { NextRequest, NextResponse } from "next/server"
import { destroySession } from "@/lib/session"

/**
 * GET /api/oauth/logout
 *
 * Global Logout Endpoint
 * Destroys the dynamics.login session and redirects to returnTo URL
 */
export async function GET(request: NextRequest) {
  const returnTo = request.nextUrl.searchParams.get("returnTo")

  // Destroy the central session cookie
  await destroySession()

  // Redirect to returnTo URL if provided, otherwise to login
  const redirectUrl = returnTo || "/login"

  return NextResponse.redirect(
    redirectUrl.startsWith("http") ? redirectUrl : new URL(redirectUrl, request.nextUrl.origin)
  )
}
