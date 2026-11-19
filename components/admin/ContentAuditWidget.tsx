"use client";

import { useState, useEffect } from "react";
import { 
  AlertTriangle, 
  GitCompare, 
  PlusCircle, 
  RefreshCw, 
  Copy,
  Check,
  Clock,
  AlertCircle,
  FileText,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import Link from "next/link";

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */

interface StaleArticle {
  articleId: string;
  title: string;
  severity: "High" | "Medium" | "Low";
  reason: string;
  suggestedFix: string;
}

interface Contradiction {
  articleAId: string;
  articleATitle: string;
  articleBId: string;
  articleBTitle: string;
  conflictExplanation: string;
}

interface ContentGap {
  suggestedTitle: string;
  gapRationale: string;
  outline: string[];
}

interface AuditSummary {
  totalArticles: number;
  staleCount: number;
  contradictionCount: number;
  contentGapCount: number;
  overview: string;
}

interface ContentAuditReport {
  generatedAt: string;
  summary: AuditSummary;
  staleArticles: StaleArticle[];
  contradictions: Contradiction[];
  contentGaps: ContentGap[];
}

interface ContentAuditWidgetProps {
  initialReport?: ContentAuditReport | null;
  initialLastRunAt?: string | null;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */

function getSeverityStyle(severity: "High" | "Medium" | "Low"): string {
  const base = "inline-flex items-center px-2.5 py-1 rounded-full text-[0.7rem] font-semibold uppercase tracking-wider border";
  const styles = {
    High: "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800",
    Medium: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800",
    Low: "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-900/30 dark:text-slate-300 dark:border-slate-800",
  };
  return `${base} ${styles[severity]}`;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function copyToClipboard(text: string) {
  navigator.clipboard.writeText(text);
}

/* ------------------------------------------------------------------ */
/*  Sub-components                                                    */
/* ------------------------------------------------------------------ */

function MetricPill({ icon: Icon, count, label, color }: { 
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  count: number;
  label: string;
  color: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1 p-4 rounded-2xl bg-white dark:bg-warm-900 border border-warm-200 dark:border-warm-800">
      <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl ${color}`}>
        <Icon className="w-5 h-5" strokeWidth={2} />
      </div>
      <span className="font-display text-2xl font-bold text-warm-900 dark:text-warm-100">{count}</span>
      <span className="text-xs font-medium text-warm-500 dark:text-warm-400 uppercase tracking-wider">{label}</span>
    </div>
  );
}

function StaleArticleCard({ article }: { article: StaleArticle }) {
  return (
    <article className="rounded-2xl bg-white dark:bg-warm-900 border border-warm-200 dark:border-warm-800 p-6">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex-1">
          <Link 
            href={`/articles/${article.articleId}`} 
            target="_blank"
            rel="noopener noreferrer"
            className="font-display text-lg font-bold text-warm-900 dark:text-warm-100 hover:text-accent transition-colors"
          >
            {article.title}
          </Link>
          <span className={getSeverityStyle(article.severity)}>{article.severity}</span>
        </div>
      </div>
      <p className="text-warm-600 dark:text-warm-400 mb-3">{article.reason}</p>
      <p className="text-sm text-warm-500 dark:text-warm-500 bg-warm-50 dark:bg-warm-800/50 p-3 rounded-xl">
        <strong className="text-warm-700 dark:text-warm-300">Suggested fix:</strong> {article.suggestedFix}
      </p>
    </article>
  );
}

function ContradictionCard({ contradiction }: { contradiction: Contradiction }) {
  return (
    <article className="rounded-2xl bg-white dark:bg-warm-900 border border-warm-200 dark:border-warm-800 p-6">
      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
          <p className="font-medium text-red-700 dark:text-red-300 mb-1">Article A</p>
          <Link 
            href={`/articles/${contradiction.articleAId}`} 
            target="_blank"
            rel="noopener noreferrer"
            className="font-display text-sm font-bold text-warm-900 dark:text-warm-100 hover:text-accent transition-colors"
          >
            {contradiction.articleATitle}
          </Link>
        </div>
        <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
          <p className="font-medium text-blue-700 dark:text-blue-300 mb-1">Article B</p>
          <Link 
            href={`/articles/${contradiction.articleBId}`} 
            target="_blank"
            rel="noopener noreferrer"
            className="font-display text-sm font-bold text-warm-900 dark:text-warm-100 hover:text-accent transition-colors"
          >
            {contradiction.articleBTitle}
          </Link>
        </div>
      </div>
      <p className="text-warm-600 dark:text-warm-400">{contradiction.conflictExplanation}</p>
    </article>
  );
}

function ContentGapCard({ gap, index }: { gap: ContentGap; index: number }) {
  const [copied, setCopied] = useState(false);
  
  const handleCopy = () => {
    const outlineText = gap.outline.map((item, i) => `${i + 1}. ${item}`).join("\n");
    const fullText = `# ${gap.suggestedTitle}\n\n## Rationale\n${gap.gapRationale}\n\n## Outline\n${outlineText}`;
    copyToClipboard(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <article className="rounded-2xl bg-white dark:bg-warm-900 border border-warm-200 dark:border-warm-800 p-6">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex-1">
          <h3 className="font-display text-lg font-bold text-warm-900 dark:text-warm-100">
            {gap.suggestedTitle}
          </h3>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-accent dark:text-warm-300 hover:bg-accent/10 dark:hover:bg-warm-300/10 transition-colors"
        >
          <Copy className="w-4 h-4" strokeWidth={2} />
          {copied ? (
            <>
              <Check className="w-4 h-4" strokeWidth={2} />
              Copied
            </>
          ) : (
            "Copy Outline"
          )}
        </button>
      </div>
      <p className="text-warm-600 dark:text-warm-400 mb-4">{gap.gapRationale}</p>
      <div className="space-y-2">
        {gap.outline.map((item, i) => (
          <div key={i} className="flex gap-3 text-sm text-warm-600 dark:text-warm-400">
            <span className="font-mono text-accent dark:text-warm-400 shrink-0">{i + 1}.</span>
            <span>{item}</span>
          </div>
        ))}
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                    */
/* ------------------------------------------------------------------ */

export default function ContentAuditWidget({ 
  initialReport, 
  initialLastRunAt 
}: ContentAuditWidgetProps) {
  const [report, setReport] = useState<ContentAuditReport | null>(initialReport || null);
  const [lastRunAt, setLastRunAt] = useState<string | null>(initialLastRunAt || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"stale" | "contradictions" | "gaps">("stale");
  
  const runAudit = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch("/api/admin/content-audit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-secret": process.env.NEXT_PUBLIC_ADMIN_SECRET || "",
        },
        body: JSON.stringify({ forceRefresh: true }),
      });
      
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to run audit");
      }
      
      const data = await response.json();
      setReport(data.report);
      setLastRunAt(data.lastRunAt);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run audit");
    } finally {
      setLoading(false);
    }
  };

  // Load initial data if not provided
  useEffect(() => {
    if (!report && !initialLastRunAt) {
      const loadCached = async () => {
        try {
          const response = await fetch("/api/admin/content-audit", {
            headers: {
              "x-admin-secret": process.env.NEXT_PUBLIC_ADMIN_SECRET || "",
            },
          });
          
          if (response.ok) {
            const data = await response.json();
            setReport(data.report);
            setLastRunAt(data.lastRunAt);
          }
        } catch (err) {
          console.warn("[ContentAuditWidget] Failed to load cached audit:", err);
        }
      };
      loadCached();
    }
  }, [report, initialLastRunAt]);

  if (!report) {
    return (
      <div className="rounded-3xl bg-white dark:bg-warm-900 border border-warm-200 dark:border-warm-800 p-8 text-center">
        <div className="max-w-xl mx-auto">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-warm-100 dark:bg-warm-800 mb-4">
            <FileText className="w-8 h-8 text-warm-500 dark:text-warm-400" strokeWidth={1.5} />
          </div>
          <h3 className="font-display text-xl font-bold text-warm-900 dark:text-warm-100 mb-2">
            Content Audit Dashboard
          </h3>
          <p className="text-warm-600 dark:text-warm-400 mb-6">
            Analyze your article library for stale content, contradictions, and content gaps.
          </p>
          <button
            onClick={runAudit}
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-warm-900 dark:bg-warm-100 text-cream dark:text-deep font-semibold hover:bg-warm-800 dark:hover:bg-white transition-colors"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} strokeWidth={2} />
            {loading ? "Running Audit..." : "Run First Audit"}
          </button>
          {error && (
            <p className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p>
          )}
        </div>
      </div>
    );
  }

  const { summary, staleArticles, contradictions, contentGaps } = report;

  return (
    <div className="space-y-8">
      {/* Header with metrics and run button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-warm-900 dark:text-warm-100">
            Content Audit Dashboard
          </h2>
          <p className="mt-1 text-warm-600 dark:text-warm-400">
            Last run: <time className="font-mono text-warm-900 dark:text-warm-100">{formatDate(lastRunAt || report.generatedAt)}</time>
          </p>
        </div>
        <button
          onClick={runAudit}
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent text-cream font-semibold hover:bg-accent/90 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} strokeWidth={2} />
          {loading ? "Running..." : "Run New Audit"}
        </button>
      </div>

      {/* Metric Pills */}
      <div className="grid grid-cols-4 gap-4">
        <MetricPill 
          icon={Clock} 
          count={summary.staleCount} 
          label="Stale Posts" 
          color="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400" 
        />
        <MetricPill 
          icon={GitCompare} 
          count={summary.contradictionCount} 
          label="Contradictions" 
          color="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" 
        />
        <MetricPill 
          icon={PlusCircle} 
          count={summary.contentGapCount} 
          label="Content Gaps" 
          color="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" 
        />
        <MetricPill 
          icon={FileText} 
          count={summary.totalArticles} 
          label="Total Articles" 
          color="bg-warm-100 dark:bg-warm-800 text-warm-600 dark:text-warm-400" 
        />
      </div>

      {/* Overview */}
      <div className="rounded-2xl bg-warm-50 dark:bg-warm-900/50 border border-warm-200 dark:border-warm-800 p-6">
        <h3 className="font-display text-lg font-semibold text-warm-900 dark:text-warm-100 mb-2">Editorial Overview</h3>
        <p className="text-warm-600 dark:text-warm-400">{summary.overview}</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-warm-200 dark:border-warm-800">
        <nav className="flex gap-1" role="tablist">
          <button
            role="tab"
            aria-selected={activeTab === "stale"}
            onClick={() => setActiveTab("stale")}
            className={`px-4 py-3 text-sm font-medium rounded-t-2xl transition-colors ${
              activeTab === "stale"
                ? "text-accent border-b-2 border-accent"
                : "text-warm-500 dark:text-warm-400 hover:text-warm-700 dark:hover:text-warm-300"
            }`}
          >
            <AlertTriangle className="w-4 h-4 inline mr-1.5" strokeWidth={2} />
            Needs Refresh ({summary.staleCount})
          </button>
          <button
            role="tab"
            aria-selected={activeTab === "contradictions"}
            onClick={() => setActiveTab("contradictions")}
            className={`px-4 py-3 text-sm font-medium rounded-t-2xl transition-colors ${
              activeTab === "contradictions"
                ? "text-accent border-b-2 border-accent"
                : "text-warm-500 dark:text-warm-400 hover:text-warm-700 dark:hover:text-warm-300"
            }`}
          >
            <GitCompare className="w-4 h-4 inline mr-1.5" strokeWidth={2} />
            Contradictions ({summary.contradictionCount})
          </button>
          <button
            role="tab"
            aria-selected={activeTab === "gaps"}
            onClick={() => setActiveTab("gaps")}
            className={`px-4 py-3 text-sm font-medium rounded-t-2xl transition-colors ${
              activeTab === "gaps"
                ? "text-accent border-b-2 border-accent"
                : "text-warm-500 dark:text-warm-400 hover:text-warm-700 dark:hover:text-warm-300"
            }`}
          >
            <PlusCircle className="w-4 h-4 inline mr-1.5" strokeWidth={2} />
            Content Gaps ({summary.contentGapCount})
          </button>
        </nav>
      </div>

      {/* Tab Panels */}
      <div className="mt-4">
        {activeTab === "stale" && (
          <div className="space-y-4" role="tabpanel">
            {staleArticles.length === 0 ? (
              <div className="text-center py-12">
                <AlertTriangle className="w-12 h-12 mx-auto text-emerald-500 mb-3" strokeWidth={1.5} />
                <h3 className="font-display text-lg font-semibold text-warm-900 dark:text-warm-100 mb-1">No Stale Content Found</h3>
                <p className="text-warm-600 dark:text-warm-400">All articles appear current and relevant.</p>
              </div>
            ) : (
              staleArticles.map((article) => (
                <StaleArticleCard key={article.articleId} article={article} />
              ))
            )}
          </div>
        )}

        {activeTab === "contradictions" && (
          <div className="space-y-4" role="tabpanel">
            {contradictions.length === 0 ? (
              <div className="text-center py-12">
                <GitCompare className="w-12 h-12 mx-auto text-emerald-500 mb-3" strokeWidth={1.5} />
                <h3 className="font-display text-lg font-semibold text-warm-900 dark:text-warm-100 mb-1">No Contradictions Found</h3>
                <p className="text-warm-600 dark:text-warm-400">Articles are internally consistent.</p>
              </div>
            ) : (
              contradictions.map((contradiction, i) => (
                <ContradictionCard key={i} contradiction={contradiction} />
              ))
            )}
          </div>
        )}

        {activeTab === "gaps" && (
          <div className="space-y-4" role="tabpanel">
            {contentGaps.length === 0 ? (
              <div className="text-center py-12">
                <PlusCircle className="w-12 h-12 mx-auto text-emerald-500 mb-3" strokeWidth={1.5} />
                <h3 className="font-display text-lg font-semibold text-warm-900 dark:text-warm-100 mb-1">No Content Gaps Identified</h3>
                <p className="text-warm-600 dark:text-warm-400">The library appears well-covered.</p>
              </div>
            ) : (
              contentGaps.map((gap, i) => (
                <ContentGapCard key={i} gap={gap} index={i} />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}