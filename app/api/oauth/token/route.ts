import { NextRequest, NextResponse } from "next/server"
import { validateClientCredentials, exchangeAuthCode, createRefreshToken } from "@/lib/oauth"
import { signAccessToken } from "@/lib/jwt"

/**
 * POST /api/oauth/token
 *
 * OAuth 2.0 Token Endpoint
 * Exchanges an authorization code for an access token
 */
export async function POST(request: NextRequest) {
  let body: Record<string, string>

  // Support both JSON and form-urlencoded
  const contentType = request.headers.get("content-type") || ""
  if (contentType.includes("application/json")) {
    body = await request.json()
  } else {
    const formData = await request.formData()
    body = Object.fromEntries(formData) as Record<string, string>
  }

  const { grant_type, code, redirect_uri, client_id, client_secret } = body

  // Validate grant type
  if (grant_type !== "authorization_code") {
    return NextResponse.json(
      { error: "unsupported_grant_type", error_description: "Only 'authorization_code' is supported" },
      { status: 400 }
    )
  }

  // Validate required params
  if (!code || !redirect_uri || !client_id || !client_secret) {
    return NextResponse.json(
      { error: "invalid_request", error_description: "Missing required parameters" },
      { status: 400 }
    )
  }

  // Validate client credentials
  const client = await validateClientCredentials(client_id, client_secret)
  if (!client) {
    return NextResponse.json(
      { error: "invalid_client", error_description: "Invalid client credentials" },
      { status: 401 }
    )
  }

  // Exchange auth code for user data
  const user = await exchangeAuthCode(code, client_id, redirect_uri)
  if (!user) {
    return NextResponse.json(
      { error: "invalid_grant", error_description: "Invalid, expired, or already used authorization code" },
      { status: 400 }
    )
  }

  // Sign JWT access token
  const accessToken = await signAccessToken({
    sub: user.id,
    email: user.email,
    username: user.username,
    name: user.name || undefined,
  })

  // Generate refresh token
  const refreshToken = await createRefreshToken(user.id, client_id)

  return NextResponse.json({
    access_token: accessToken,
    token_type: "Bearer",
    expires_in: 3600, // 1 hour
    refresh_token: refreshToken,
  })
}
