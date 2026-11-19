import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { verifyAdminSecret, getAdminSecretFromHeaders, getAdminSecretFromCookies } from "@/lib/admin/auth";
import { getCachedAudit, getLastRunTime } from "@/lib/admin/audit-engine";
import ContentAuditWidget from "@/components/admin/ContentAuditWidget";

/**
 * Admin Content Audit Dashboard
 * Protected route - requires ADMIN_SECRET authentication
 */

export default async function ContentAuditPage() {
  // Check authentication
  const headersList = await headers();
  const secretFromHeader = getAdminSecretFromHeaders(headersList);
  const secretFromCookie = getAdminSecretFromCookies(headersList.get("cookie"));
  const secret = secretFromHeader || secretFromCookie;

  if (!verifyAdminSecret(secret)) {
    notFound();
  }

  // Fetch cached audit data for initial render
  const [report, lastRunAt] = await Promise.all([
    getCachedAudit(),
    getLastRunTime(),
  ]);

  return (
    <div className="min-h-screen bg-warm-50 dark:bg-warm-950 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <header className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Link 
              href="/" 
              className="inline-flex items-center gap-2 text-sm font-medium text-warm-500 dark:text-warm-400 hover:text-warm-700 dark:hover:text-warm-200 transition-colors mb-4 block"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              Back to The Ledger
            </Link>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-warm-900 dark:text-warm-100">
              Content Audit Dashboard
            </h1>
            <p className="mt-2 text-warm-600 dark:text-warm-400 max-w-2xl">
              Automated editorial health check for your article library. Detects stale content, cross-article contradictions, and suggests new content opportunities.
            </p>
          </div>
          <div className="text-right">
            <time className="text-sm font-mono text-warm-500 dark:text-warm-400" dateTime={lastRunAt || ""}>
              Last updated: {lastRunAt ? new Date(lastRunAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              }) : "Never"}
            </time>
          </div>
        </header>

        {/* Audit Widget */}
        <ContentAuditWidget 
          initialReport={report}
          initialLastRunAt={lastRunAt}
        />
      </div>
    </div>
  );
}

/**
 * Client-side link component for the header
 */
import Link from "next/link";