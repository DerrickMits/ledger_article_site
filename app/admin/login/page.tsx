"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Eye, EyeOff, AlertCircle } from "lucide-react";
import Link from "next/link";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/admin/content-audit";
  
  const [secret, setSecret] = useState("");
  const [showSecret, setShowSecret] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/content-audit", {
        method: "GET",
        headers: {
          "x-admin-secret": secret,
        },
      });

      // 200 = has cached report, 404 = valid secret but no report yet, 401 = invalid secret
      if (response.ok || response.status === 404) {
        // Store secret in cookie for middleware
        document.cookie = `admin_secret=${secret}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
        router.push(redirect);
        router.refresh();
      } else if (response.status === 401) {
        setError("Invalid admin secret. Please try again.");
      } else {
        setError("Connection error. Please try again.");
      }
    } catch {
      setError("Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-warm-50 dark:bg-warm-950">
      <div className="w-full max-w-md">
        {/* Back link */}
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-sm font-medium text-warm-500 dark:text-warm-400 hover:text-warm-700 dark:hover:text-warm-200 transition-colors mb-8"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back to The Ledger
        </Link>

        {/* Login Card */}
        <div className="rounded-3xl bg-white dark:bg-warm-900 border border-warm-200 dark:border-warm-800 p-8 sm:p-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/10 dark:bg-accent/20 mb-4">
              <Lock className="w-8 h-8 text-accent dark:text-warm-300" strokeWidth={1.5} />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-warm-900 dark:text-warm-100">
              Admin Access
            </h1>
            <p className="mt-2 text-warm-600 dark:text-warm-400">
              Enter your admin secret to access the content audit dashboard.
            </p>
          </div>

          {error && (
            <div className="mb-6 flex items-center gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" strokeWidth={2} />
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="secret" className="block text-sm font-medium text-warm-700 dark:text-warm-300 mb-2">
                Admin Secret
              </label>
              <div className="relative">
                <input
                  type={showSecret ? "text" : "password"}
                  id="secret"
                  name="secret"
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  placeholder="Enter admin secret"
                  required
                  className="w-full px-4 py-3 pr-12 rounded-xl bg-warm-50 dark:bg-warm-800 border border-warm-200 dark:border-warm-700 text-warm-900 dark:text-warm-100 placeholder-warm-400 dark:placeholder-warm-500 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowSecret(!showSecret)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-warm-400 hover:text-warm-600 dark:hover:text-warm-300 transition-colors"
                >
                  {showSecret ? <EyeOff className="w-5 h-5" strokeWidth={2} /> : <Eye className="w-5 h-5" strokeWidth={2} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !secret}
              className="w-full py-3 px-4 rounded-xl bg-warm-900 dark:bg-warm-100 text-cream dark:text-deep font-semibold hover:bg-warm-800 dark:hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Verifying...
                </>
              ) : (
                "Access Dashboard"
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-warm-500 dark:text-warm-500">
            The admin secret is set via the <code className="font-mono bg-warm-100 dark:bg-warm-800 px-1.5 py-0.5 rounded text-xs">ADMIN_SECRET</code> environment variable.
          </p>
        </div>
      </div>
    </div>
  );
}

import { Suspense } from "react";

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-pulse text-warm-500">Loading...</div></div>}>
      <LoginForm />
    </Suspense>
  );
}