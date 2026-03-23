"use client"

import { revokeAppAccess } from "./actions"
import { useActionState } from "react"
import { useFormStatus } from "react-dom"

function RevokeButton() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      className="text-xs text-[var(--destructive)] hover:underline disabled:opacity-50"
      disabled={pending}
    >
      {pending ? "Revoking..." : "Revoke"}
    </button>
  )
}

function AppItem({ app, userId }: { app: { clientId: string; name: string }; userId: string }) {
  const revokeWithIds = revokeAppAccess.bind(null, userId, app.clientId)
  const [, dispatch] = useActionState(revokeWithIds, undefined)

  return (
    <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[var(--muted)]">
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
            <line x1="8" y1="21" x2="16" y2="21" />
            <line x1="12" y1="17" x2="12" y2="21" />
          </svg>
        </div>
        <span className="text-sm text-white">{app.name}</span>
      </div>
      <form action={dispatch}>
        <RevokeButton />
      </form>
    </div>
  )
}

export function ConnectedApps({
  apps,
  userId,
}: {
  apps: { clientId: string; name: string }[]
  userId: string
}) {
  if (apps.length === 0) {
    return (
      <p className="text-[var(--muted)] text-sm">
        No applications are currently connected to your account.
      </p>
    )
  }

  return (
    <div>
      {apps.map((app) => (
        <AppItem key={app.clientId} app={app} userId={userId} />
      ))}
    </div>
  )
}
