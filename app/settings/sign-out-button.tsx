"use client"

import { signOut } from "@/lib/actions/auth"

export function SignOutButton() {
  return (
    <form action={signOut}>
      <button type="submit" className="text-sm text-[var(--muted)] hover:text-white transition-colors">
        Sign Out
      </button>
    </form>
  )
}
