/**
 * CLI script to register a new OAuth client
 *
 * Usage:
 *   npx tsx scripts/register-client.ts --name "Musical.bio" --redirectUri "https://musical.bio/api/auth/callback/dynamics"
 */

import dotenv from "dotenv"
dotenv.config({ path: ".env.local" })
import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { randomBytes } from "crypto"

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

function parseArgs() {
  const args = process.argv.slice(2)
  const parsed: Record<string, string> = {}

  for (let i = 0; i < args.length; i += 2) {
    const key = args[i].replace(/^--/, "")
    const value = args[i + 1]
    if (key && value) parsed[key] = value
  }

  return parsed
}

async function main() {
  const { name, redirectUri } = parseArgs()

  if (!name || !redirectUri) {
    console.error("Usage: npx tsx scripts/register-client.ts --name <app-name> --redirectUri <uri>")
    console.error('Example: npx tsx scripts/register-client.ts --name "Musical.bio" --redirectUri "https://musical.bio/api/auth/callback/dynamics"')
    process.exit(1)
  }

  const clientSecret = randomBytes(32).toString("hex")

  const client = await prisma.oAuthClient.create({
    data: {
      name,
      clientSecret,
      redirectUris: [redirectUri],
    },
  })

  console.log("\n✅ OAuth Client registered successfully!\n")
  console.log("╔════════════════════════════════════════════════════════════╗")
  console.log(`║  Name:          ${name.padEnd(42)}║`)
  console.log(`║  Client ID:     ${client.clientId.padEnd(42)}║`)
  console.log(`║  Client Secret: ${clientSecret.substring(0, 20)}...${" ".repeat(19)}║`)
  console.log(`║  Redirect URI:  ${redirectUri.substring(0, 42).padEnd(42)}║`)
  console.log("╚════════════════════════════════════════════════════════════╝")
  console.log("\n⚠️  Save these credentials immediately — the client secret cannot be recovered!\n")
  console.log("Full Client Secret:", clientSecret)
  console.log("Full Client ID:", client.clientId)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
