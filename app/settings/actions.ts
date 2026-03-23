"use server"

import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function revokeAppAccess(_userId: string, clientId: string) {
  await prisma.authToken.updateMany({
    where: {
      userId: _userId,
      clientId: clientId,
      revoked: false,
    },
    data: { revoked: true },
  })

  revalidatePath("/settings")
  return { success: true }
}
