"use client"

import { useActionState } from "react"
import { useFormStatus } from "react-dom"
import { signIn } from "@/lib/actions/auth"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, Suspense } from "react"

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" className="btn-primary" disabled={pending}>
      {pending ? "Signing in..." : "Sign In"}
    </button>
  )
}

function LoginFormInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const returnTo = searchParams.get("returnTo")
  const [errorMessage, dispatch] = useActionState(signIn, undefined)

  useEffect(() => {
    if (errorMessage === "success") {
      if (returnTo) {
        router.push(returnTo)
      } else {
        router.push("/settings")
      }
      router.refresh()
    }
  }, [errorMessage, router, returnTo])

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
        <h1 className="text-3xl font-semibold text-white mb-2">Welcome Back</h1>
        <p className="text-[var(--muted)] text-sm">
          Sign in to your Dynamics account
        </p>
      </div>

      <form action={dispatch} className="space-y-5">
        {/* Pass returnTo through the form */}
        {returnTo && <input type="hidden" name="returnTo" value={returnTo} />}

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
        </div>

        {errorMessage && errorMessage !== "success" && (
          <p className="text-sm text-[var(--destructive)] text-center">{errorMessage}</p>
        )}

        <SubmitButton />

        <p className="text-center text-[var(--muted)] text-sm mt-6">
          Don&apos;t have an account?{" "}
          <Link
            href={returnTo ? `/signup?returnTo=${encodeURIComponent(returnTo)}` : "/signup"}
            className="text-white hover:underline"
          >
            Sign up
          </Link>
        </p>
      </form>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="glass-card p-8 w-full max-w-md animate-pulse">
        <div className="h-8 bg-white/5 rounded mb-4" />
        <div className="h-4 bg-white/5 rounded mb-8 w-3/4 mx-auto" />
        <div className="space-y-5">
          <div className="h-11 bg-white/5 rounded" />
          <div className="h-11 bg-white/5 rounded" />
          <div className="h-11 bg-white/10 rounded" />
        </div>
      </div>
    }>
      <LoginFormInner />
    </Suspense>
  )
}
