"use client"

import { useActionState } from "react"
import { useFormStatus } from "react-dom"
import { changePassword } from "@/lib/actions/auth"

function ChangeButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" className="btn-primary" style={{ maxWidth: "180px" }} disabled={pending}>
      {pending ? "Changing..." : "Change Password"}
    </button>
  )
}

export function PasswordForm() {
  const [state, dispatch] = useActionState(changePassword, undefined)

  return (
    <form action={dispatch} className="space-y-4">
      <div>
        <label htmlFor="currentPassword" className="auth-label">Current Password</label>
        <input
          id="currentPassword"
          name="currentPassword"
          type="password"
          placeholder="••••••••"
          required
          className="auth-input"
        />
      </div>

      <div>
        <label htmlFor="newPassword" className="auth-label">New Password</label>
        <input
          id="newPassword"
          name="newPassword"
          type="password"
          placeholder="••••••••"
          required
          minLength={6}
          className="auth-input"
        />
        <p className="text-[#52525b] text-xs mt-1">Must be at least 6 characters</p>
      </div>

      {state?.error && (
        <p className="text-sm text-[var(--destructive)]">{state.error}</p>
      )}
      {state?.success && (
        <p className="text-sm text-green-400">Password changed successfully</p>
      )}

      <ChangeButton />
    </form>
  )
}
