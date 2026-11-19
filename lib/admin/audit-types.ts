/**
 * Content Audit Types
 * Type definitions for the automated content audit system.
 */

export type Severity = "High" | "Medium" | "Low";

export interface StaleArticle {
  articleId: string;
  title: string;
  severity: Severity;
  reason: string;
  suggestedFix: string;
}

export interface Contradiction {
  articleAId: string;
  articleATitle: string;
  articleBId: string;
  articleBTitle: string;
  conflictExplanation: string;
}

export interface ContentGap {
  suggestedTitle: string;
  gapRationale: string;
  outline: string[]; // 4-5 structured section bullet points
}

export interface AuditSummary {
  totalArticles: number;
  staleCount: number;
  contradictionCount: number;
  contentGapCount: number;
  overview: string;
}

export interface ContentAuditReport {
  generatedAt: string; // ISO timestamp
  summary: AuditSummary;
  staleArticles: StaleArticle[];
  contradictions: Contradiction[];
  contentGaps: ContentGap[];
}

export interface ArticleForAudit {
  slug: string;
  title: string;
  date: string;
  category: string;
  excerpt: string;
  content: string;
  headings: Array<{ slug: string; text: string; level: 2 | 3 }>;
}

export interface AuditCache {
  report: ContentAuditReport;
  lastRunAt: string;
}