import { SignJWT, jwtVerify } from "jose"

const secret = new TextEncoder().encode(process.env.JWT_SECRET)

export interface JwtPayload {
  sub: string
  email: string
  username: string
  name?: string
}

/**
 * Sign an OAuth access token JWT (for external apps)
 * Contains user identity claims per OIDC spec
 */
export async function signAccessToken(payload: JwtPayload, expiresIn = "1h") {
  return new SignJWT({
    sub: payload.sub,
    email: payload.email,
    username: payload.username,
    name: payload.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secret)
}

/**
 * Verify an OAuth access token JWT
 */
export async function verifyAccessToken(token: string): Promise<JwtPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret)
    return {
      sub: payload.sub as string,
      email: payload.email as string,
      username: payload.username as string,
      name: payload.name as string | undefined,
    }
  } catch {
    return null
  }
}
