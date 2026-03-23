"use client"

import { useActionState } from "react"
import { useFormStatus } from "react-dom"
import { signUp } from "@/lib/actions/auth"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, Suspense } from "react"

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" className="btn-primary" disabled={pending}>
      {pending ? "Creating account..." : "Create Account"}
    </button>
  )
}

function SignupFormInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const returnTo = searchParams.get("returnTo")
  const [state, dispatch] = useActionState(signUp, undefined)

  useEffect(() => {
    if (state?.success) {
      if (returnTo) {
        router.push(returnTo)
      } else {
        router.push("/settings")
      }
      router.refresh()
    }
  }, [state, router, returnTo])

  return (
    <div className="glass-card p-8 w-full max-w-md">
      {/* Logo / Brand */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/10 mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </div>
        <h1 className="text-3xl font-semibold text-white mb-2">Create Account</h1>
        <p className="text-[var(--muted)] text-sm">
          Sign up to access the Dynamics ecosystem
        </p>
      </div>

      <form action={dispatch} className="space-y-5">
        <div>
          <label htmlFor="name" className="auth-label">Name</label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="John Doe"
            required
            className="auth-input"
          />
        </div>

        <div>
          <label htmlFor="username" className="auth-label">Username</label>
          <input
            id="username"
            name="username"
            type="text"
            placeholder="johndoe"
            required
            pattern="[a-zA-Z0-9_-]+"
            title="Username can only contain letters, numbers, hyphens, and underscores"
            className="auth-input"
          />
          <p className="text-[#52525b] text-xs mt-1">
            Letters, numbers, hyphens, and underscores only
          </p>
        </div>

        <div>
          <label htmlFor="email" className="auth-label">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="you@example.com"
            required
            className="auth-input"
          />
        </div>

        <div>
          <label htmlFor="password" className="auth-label">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="••••••••"
            required
            minLength={6}
            className="auth-input"
          />
          <p className="text-[#52525b] text-xs mt-1">Must be at least 6 characters</p>
        </div>

        {state?.error && (
          <p className="text-sm text-[var(--destructive)] text-center">{state.error}</p>
        )}

        <SubmitButton />

        <p className="text-center text-[var(--muted)] text-sm mt-6">
          Already have an account?{" "}
          <Link
            href={returnTo ? `/login?returnTo=${encodeURIComponent(returnTo)}` : "/login"}
            className="text-white hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </div>
  )
}

export default function SignupPage() {
  return (
    <Suspense fallback={
      <div className="glass-card p-8 w-full max-w-md animate-pulse">
        <div className="h-8 bg-white/5 rounded mb-4" />
        <div className="h-4 bg-white/5 rounded mb-8 w-3/4 mx-auto" />
        <div className="space-y-5">
          <div className="h-11 bg-white/5 rounded" />
          <div className="h-11 bg-white/5 rounded" />
          <div className="h-11 bg-white/5 rounded" />
          <div className="h-11 bg-white/5 rounded" />
          <div className="h-11 bg-white/10 rounded" />
        </div>
      </div>
    }>
      <SignupFormInner />
    </Suspense>
  )
}
