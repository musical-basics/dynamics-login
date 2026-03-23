import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { ProfileForm } from "./profile-form"
import { PasswordForm } from "./password-form"
import { ConnectedApps } from "./connected-apps"
import { SignOutButton } from "./sign-out-button"

export default async function SettingsPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
  })
  if (!user) redirect("/login")

  // Get connected apps (OAuth clients that have active tokens for this user)
  const activeTokens = await prisma.authToken.findMany({
    where: {
      userId: user.id,
      revoked: false,
      expiresAt: { gt: new Date() },
    },
    select: { clientId: true },
    distinct: ["clientId"],
  })

  const connectedClientIds = activeTokens.map((t: { clientId: string }) => t.clientId)
  const connectedApps = connectedClientIds.length > 0
    ? await prisma.oAuthClient.findMany({
        where: { clientId: { in: connectedClientIds } },
        select: { clientId: true, name: true },
      })
    : []

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-white/5 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="text-sm font-medium text-white">Dynamics</span>
          </div>
          <SignOutButton />
        </div>
      </header>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-semibold text-white mb-1">Account Settings</h1>
        <p className="text-[var(--muted)] text-sm mb-10">
          Manage your profile and connected applications
        </p>

        <div className="space-y-8">
          {/* Profile Section */}
          <section>
            <h2 className="text-lg font-medium text-white mb-4">Profile</h2>
            <div className="settings-card">
              <ProfileForm
                name={user.name || ""}
                username={user.username}
                email={user.email}
              />
            </div>
          </section>

          {/* Password Section */}
          <section>
            <h2 className="text-lg font-medium text-white mb-4">Password</h2>
            <div className="settings-card">
              <PasswordForm />
            </div>
          </section>

          {/* Connected Apps Section */}
          <section>
            <h2 className="text-lg font-medium text-white mb-4">Connected Applications</h2>
            <div className="settings-card">
              <ConnectedApps apps={connectedApps} userId={user.id} />
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
