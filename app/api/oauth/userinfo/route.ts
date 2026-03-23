import { NextRequest, NextResponse } from "next/server"
import { verifyAccessToken } from "@/lib/jwt"
import { prisma } from "@/lib/prisma"

/**
 * GET /api/oauth/userinfo
 *
 * OIDC UserInfo Endpoint
 * Returns user identity claims from a valid Bearer JWT
 */
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization")

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return NextResponse.json(
      { error: "Missing or invalid Authorization header" },
      { status: 401 }
    )
  }

  const token = authHeader.split(" ")[1]
  const payload = await verifyAccessToken(token)

  if (!payload) {
    return NextResponse.json(
      { error: "Invalid or expired access token" },
      { status: 401 }
    )
  }

  // Fetch fresh user data from DB
  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
  })

  if (!user) {
    return NextResponse.json(
      { error: "User not found" },
      { status: 404 }
    )
  }

  // Return OIDC-standard claims
  return NextResponse.json({
    sub: user.id,
    email: user.email,
    username: user.username,
    name: user.name,
    picture: user.globalAvatar,
  })
}
