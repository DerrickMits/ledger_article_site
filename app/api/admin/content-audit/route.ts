/**
 * GET /api/admin/content-audit
 * Returns the cached content audit report.
 * 
 * POST /api/admin/content-audit
 * Triggers a new content audit run.
 * 
 * Both endpoints require admin authentication via ADMIN_SECRET.
 */

import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSecret, getAdminSecretFromHeaders, createUnauthorizedResponse } from "@/lib/admin/auth";
import { runContentAudit, getCachedAudit, getLastRunTime } from "@/lib/admin/audit-engine";

/* ------------------------------------------------------------------ */
/*  Auth Helper                                                       */
/* ------------------------------------------------------------------ */

function checkAuth(request: NextRequest): boolean {
  const secret = getAdminSecretFromHeaders(request.headers);
  return verifyAdminSecret(secret);
}

/* ------------------------------------------------------------------ */
/*  GET - Retrieve cached audit report                                */
/* ------------------------------------------------------------------ */

export async function GET(request: NextRequest) {
  if (!checkAuth(request)) {
    return createUnauthorizedResponse();
  }

  try {
    const report = await getCachedAudit();
    const lastRunAt = await getLastRunTime();

    if (!report) {
      return NextResponse.json(
        { error: "No audit report found. Run a new audit first." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      report,
      lastRunAt,
      cached: true,
    });
  } catch (err) {
    console.error("[Content Audit API] GET error:", err);
    return NextResponse.json(
      { error: "Failed to retrieve audit report" },
      { status: 500 }
    );
  }
}

/* ------------------------------------------------------------------ */
/*  POST - Trigger new audit                                          */
/* ------------------------------------------------------------------ */

export async function POST(request: NextRequest) {
  if (!checkAuth(request)) {
    return createUnauthorizedResponse();
  }

  try {
    const body = await request.json().catch(() => ({}));
    const forceRefresh = body.forceRefresh === true;

    console.log("[Content Audit API] Starting new audit...");
    const report = await runContentAudit(forceRefresh);

    return NextResponse.json({
      report,
      lastRunAt: report.generatedAt,
      cached: false,
      message: "Audit completed successfully",
    });
  } catch (err) {
    console.error("[Content Audit API] POST error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Audit generation failed" },
      { status: 500 }
    );
  }
}