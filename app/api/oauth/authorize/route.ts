import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/session"
import { validateClient, createAuthCode } from "@/lib/oauth"

/**
 * GET /api/oauth/authorize
 *
 * OAuth 2.0 Authorization Endpoint
 * Accepts: client_id, redirect_uri, response_type=code, state, scope
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const clientId = searchParams.get("client_id")
  const redirectUri = searchParams.get("redirect_uri")
  const responseType = searchParams.get("response_type")
  const state = searchParams.get("state")

  // Validate required params
  if (!clientId || !redirectUri || !responseType) {
    return NextResponse.json(
      { error: "Missing required parameters: client_id, redirect_uri, response_type" },
      { status: 400 }
    )
  }

  if (responseType !== "code") {
    return NextResponse.json(
      { error: "Unsupported response_type. Only 'code' is supported." },
      { status: 400 }
    )
  }

  // Validate client and redirect URI
  const client = await validateClient(clientId, redirectUri)
  if (!client) {
    return NextResponse.json(
      { error: "Invalid client_id or redirect_uri" },
      { status: 400 }
    )
  }

  // Check if user is logged in
  const session = await getSession()
  if (!session) {
    // Redirect to login, preserving the full authorize URL as returnTo
    const currentUrl = request.nextUrl.toString()
    const loginUrl = new URL("/login", request.nextUrl.origin)
    loginUrl.searchParams.set("returnTo", currentUrl)
    return NextResponse.redirect(loginUrl)
  }

  // User is logged in — generate auth code
  const code = await createAuthCode(session.userId, clientId, redirectUri)

  // Redirect back to the client with code and state
  const callbackUrl = new URL(redirectUri)
  callbackUrl.searchParams.set("code", code)
  if (state) {
    callbackUrl.searchParams.set("state", state)
  }

  return NextResponse.redirect(callbackUrl)
}
