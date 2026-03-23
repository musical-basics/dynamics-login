"use server"

import { prisma } from "@/lib/prisma"
import { createSession, destroySession } from "@/lib/session"
import bcrypt from "bcrypt"
import { z } from "zod"
import { redirect } from "next/navigation"

const signUpSchema = z.object({
  name: z.string().min(1, "Name is required"),
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .regex(/^[a-zA-Z0-9_-]+$/, "Username can only contain letters, numbers, hyphens, and underscores"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

const signInSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

export async function signUp(
  _prevState: { error?: string; success?: boolean } | undefined,
  formData: FormData
) {
  const parsed = signUpSchema.safeParse({
    name: formData.get("name"),
    username: formData.get("username"),
    email: formData.get("email"),
    password: formData.get("password"),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message }
  }

  const { name, username, email, password } = parsed.data

  // Check if email already exists
  const existingEmail = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  })
  if (existingEmail) {
    return { error: "An account with this email already exists" }
  }

  // Check if username already exists
  const existingUsername = await prisma.user.findUnique({
    where: { username: username.toLowerCase() },
  })
  if (existingUsername) {
    return { error: "This username is already taken" }
  }

  // Hash password with cost factor 12
  const passwordHash = await bcrypt.hash(password, 12)

  const user = await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      passwordHash,
      name,
      username: username.toLowerCase(),
    },
  })

  await createSession({
    userId: user.id,
    email: user.email,
    username: user.username,
  })

  return { success: true }
}

export async function signIn(
  _prevState: string | undefined,
  formData: FormData
) {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  })

  if (!parsed.success) {
    return parsed.error.issues[0].message
  }

  const { email, password } = parsed.data

  const user = await prisma.user.findFirst({
    where: {
      email: {
        equals: email.toLowerCase(),
        mode: "insensitive",
      },
    },
  })

  if (!user) {
    return "Invalid email or password"
  }

  const passwordsMatch = await bcrypt.compare(password, user.passwordHash)
  if (!passwordsMatch) {
    return "Invalid email or password"
  }

  await createSession({
    userId: user.id,
    email: user.email,
    username: user.username,
  })

  return "success"
}

export async function signOut() {
  await destroySession()
  redirect("/login")
}

export async function updateProfile(
  _prevState: { error?: string; success?: boolean } | undefined,
  formData: FormData
) {
  const { getSession } = await import("@/lib/session")
  const session = await getSession()
  if (!session) {
    return { error: "Not authenticated" }
  }

  const name = formData.get("name") as string
  const username = formData.get("username") as string

  if (username) {
    // Check if username is taken by another user
    const existing = await prisma.user.findFirst({
      where: {
        username: username.toLowerCase(),
        NOT: { id: session.userId },
      },
    })
    if (existing) {
      return { error: "This username is already taken" }
    }
  }

  await prisma.user.update({
    where: { id: session.userId },
    data: {
      ...(name && { name }),
      ...(username && { username: username.toLowerCase() }),
    },
  })

  // Refresh session with updated data
  const updatedUser = await prisma.user.findUnique({
    where: { id: session.userId },
  })
  if (updatedUser) {
    await createSession({
      userId: updatedUser.id,
      email: updatedUser.email,
      username: updatedUser.username,
    })
  }

  return { success: true }
}

export async function changePassword(
  _prevState: { error?: string; success?: boolean } | undefined,
  formData: FormData
) {
  const { getSession } = await import("@/lib/session")
  const session = await getSession()
  if (!session) {
    return { error: "Not authenticated" }
  }

  const currentPassword = formData.get("currentPassword") as string
  const newPassword = formData.get("newPassword") as string

  if (!currentPassword || !newPassword) {
    return { error: "Both fields are required" }
  }
  if (newPassword.length < 6) {
    return { error: "New password must be at least 6 characters" }
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
  })
  if (!user) {
    return { error: "User not found" }
  }

  const valid = await bcrypt.compare(currentPassword, user.passwordHash)
  if (!valid) {
    return { error: "Current password is incorrect" }
  }

  const newHash = await bcrypt.hash(newPassword, 12)
  await prisma.user.update({
    where: { id: session.userId },
    data: { passwordHash: newHash },
  })

  return { success: true }
}
