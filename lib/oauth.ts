import { prisma } from "@/lib/prisma"
import { randomBytes } from "crypto"

/**
 * Validate that a client_id exists and the redirect_uri is registered
 */
export async function validateClient(clientId: string, redirectUri: string) {
  const client = await prisma.oAuthClient.findUnique({
    where: { clientId },
  })

  if (!client) return null
  if (!client.redirectUris.includes(redirectUri)) return null

  return client
}

/**
 * Validate client credentials (client_id + client_secret)
 */
export async function validateClientCredentials(clientId: string, clientSecret: string) {
  const client = await prisma.oAuthClient.findUnique({
    where: { clientId },
  })

  if (!client) return null
  if (client.clientSecret !== clientSecret) return null

  return client
}

/**
 * Generate a cryptographically secure random string
 */
export function generateSecureCode(length = 48): string {
  return randomBytes(length).toString("hex")
}

/**
 * Create an authorization code in the database
 */
export async function createAuthCode(userId: string, clientId: string, redirectUri: string) {
  const code = generateSecureCode(32)
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000) // 5 minutes

  await prisma.authCode.create({
    data: {
      code,
      userId,
      clientId,
      redirectUri,
      expiresAt,
    },
  })

  return code
}

/**
 * Exchange an authorization code for user data
 * Returns the user if the code is valid, null otherwise
 */
export async function exchangeAuthCode(
  code: string,
  clientId: string,
  redirectUri: string
) {
  const authCode = await prisma.authCode.findUnique({
    where: { code },
    include: { user: true },
  })

  if (!authCode) return null
  if (authCode.used) return null
  if (authCode.expiresAt < new Date()) return null
  if (authCode.clientId !== clientId) return null
  if (authCode.redirectUri !== redirectUri) return null

  // Mark as used
  await prisma.authCode.update({
    where: { id: authCode.id },
    data: { used: true },
  })

  return authCode.user
}

/**
 * Create a refresh token in the database
 */
export async function createRefreshToken(userId: string, clientId: string) {
  const refreshToken = generateSecureCode(48)
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days

  await prisma.authToken.create({
    data: {
      refreshToken,
      userId,
      clientId,
      expiresAt,
    },
  })

  return refreshToken
}
