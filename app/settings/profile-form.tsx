"use client"

import { useActionState } from "react"
import { useFormStatus } from "react-dom"
import { updateProfile } from "@/lib/actions/auth"

function SaveButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" className="btn-primary" style={{ maxWidth: "120px" }} disabled={pending}>
      {pending ? "Saving..." : "Save"}
    </button>
  )
}

export function ProfileForm({
  name,
  username,
  email,
}: {
  name: string
  username: string
  email: string
}) {
  const [state, dispatch] = useActionState(updateProfile, undefined)

  return (
    <form action={dispatch} className="space-y-4">
      <div>
        <label htmlFor="name" className="auth-label">Name</label>
        <input
          id="name"
          name="name"
          type="text"
          defaultValue={name}
          className="auth-input"
        />
      </div>

      <div>
        <label htmlFor="username" className="auth-label">Username</label>
        <input
          id="username"
          name="username"
          type="text"
          defaultValue={username}
          pattern="[a-zA-Z0-9_-]+"
          className="auth-input"
        />
      </div>

      <div>
        <label className="auth-label">Email</label>
        <input
          type="email"
          value={email}
          disabled
          className="auth-input opacity-50"
        />
        <p className="text-[#52525b] text-xs mt-1">Email cannot be changed</p>
      </div>

      {state?.error && (
        <p className="text-sm text-[var(--destructive)]">{state.error}</p>
      )}
      {state?.success && (
        <p className="text-sm text-green-400">Profile updated successfully</p>
      )}

      <SaveButton />
    </form>
  )
}
