/**
 * Content Audit Engine
 * Uses Google Gemini to audit articles for staleness, contradictions, and content gaps.
 */

import { GoogleGenAI } from "@google/genai";
import fs from "fs";
import path from "path";
import { ArticleSummary, getAllArticles, getArticleBySlug } from "@/lib/articles";
import {
  ContentAuditReport,
  ArticleForAudit,
  StaleArticle,
  Contradiction,
  ContentGap,
  AuditSummary,
  AuditCache,
} from "./audit-types";

/* ------------------------------------------------------------------ */
/*  Configuration                                                     */
/* ------------------------------------------------------------------ */

const CACHE_FILE = path.join(process.cwd(), "data", "content-audit-cache.json");
const GEMINI_MODEL = "gemini-3.8-flash";

// Ensure cache directory exists
const cacheDir = path.dirname(CACHE_FILE);
if (!fs.existsSync(cacheDir)) {
  try {
    fs.mkdirSync(cacheDir, { recursive: true });
  } catch {
    // Ignore errors (e.g., read-only filesystem on Vercel)
  }
}

/* ------------------------------------------------------------------ */
/*  Cache Helpers                                                     */
/* ------------------------------------------------------------------ */

function loadCache(): AuditCache | null {
  try {
    if (fs.existsSync(CACHE_FILE)) {
      const content = fs.readFileSync(CACHE_FILE, "utf8");
      return JSON.parse(content);
    }
  } catch (err) {
    console.warn("[Content Audit] Failed to load cache:", err);
  }
  return null;
}

function saveCache(cache: AuditCache): void {
  try {
    fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2));
  } catch (err) {
    console.error("[Content Audit] Failed to save cache:", err);
  }
}

/* ------------------------------------------------------------------ */
/*  AI Client                                                         */
/* ------------------------------------------------------------------ */

let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI | null {
  if (aiClient) return aiClient;
  
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("[Content Audit] GEMINI_API_KEY not set");
    return null;
  }
  
  try {
    aiClient = new GoogleGenAI({ apiKey });
    return aiClient;
  } catch (err) {
    console.error("[Content Audit] Failed to initialize GoogleGenAI:", err);
    return null;
  }
}

/* ------------------------------------------------------------------ */
/*  Article Data Preparation                                          */
/* ------------------------------------------------------------------ */

function prepareArticleForAudit(article: ArticleSummary): ArticleForAudit {
  const fullArticle = getArticleBySlug(article.slug);
  
  return {
    slug: article.slug,
    title: article.title,
    date: article.date,
    category: article.category,
    excerpt: article.excerpt,
    content: fullArticle?.content || "",
    headings: fullArticle?.headings || [],
  };
}

function prepareAllArticles(): ArticleForAudit[] {
  const articles = getAllArticles();
  return articles.map(prepareArticleForAudit);
}

/* ------------------------------------------------------------------ */
/*  Prompt Construction                                               */
/* ------------------------------------------------------------------ */

function buildAuditPrompt(articles: ArticleForAudit[]): string {
  const articlesText = articles.map(a => 
    `ARTICLE: ${a.title}
SLUG: ${a.slug}
DATE: ${a.date}
CATEGORY: ${a.category}
EXCERPT: ${a.excerpt}
HEADINGS: ${a.headings.map(h => `${h.level === 2 ? "##" : "###"} ${h.text}`).join(", ")}
CONTENT PREVIEW: ${a.content.slice(0, 2000)}
---`
  ).join("\n");

  const today = new Date().toISOString().split("T")[0];

  return `You are a Managing Editor conducting a comprehensive audit of "The Ledger" article library.

CURRENT DATE: ${today}

ARTICLE LIBRARY (${articles.length} articles):
${articlesText}

AUDIT TASKS:

1. STALE CONTENT DETECTION
Identify articles that may be outdated. Look for:
- Time-sensitive statistics, metrics, or pricing that may have changed
- References to specific tool versions, API versions, or platform features that may be deprecated
- Articles older than 12 months on fast-moving topics (AI, automation, CRM, marketing tech)
- Dated references (e.g., "in 2023", "as of 2024", "recently launched")
- Best practices that may have evolved
- For each flagged article, assign severity: "High" (urgent update needed), "Medium" (should review), "Low" (minor refresh)

2. CROSS-ARTICLE CONTRADICTIONS
Find inconsistencies where two articles give conflicting advice, definitions, or recommendations. Examples:
- Different recommended approaches for the same problem
- Conflicting definitions of key terms
- Contradictory best practices or workflows
- Inconsistent tool/tool-version recommendations
- For each, explain the specific conflict and which articles are involved.

3. CONTENT GAPS & FOLLOW-UP OPPORTUNITIES
Identify 3-5 missing subtopics or logical next-steps not yet covered. Consider:
- Natural progressions from beginner → intermediate → advanced on existing topics
- Practical implementation guides missing for theoretical posts
- Counter-perspectives or alternative approaches not explored
- Adjacent topics readers would naturally want after reading existing posts
- For each gap, provide a suggested title, rationale, and a 4-5 point structured outline.

OUTPUT FORMAT:
Return ONLY a valid JSON object with this exact schema:
{
  "summary": {
    "totalArticles": number,
    "staleCount": number,
    "contradictionCount": number,
    "contentGapCount": number,
    "overview": "string - 2-3 sentence high-level editorial health overview"
  },
  "staleArticles": [
    {
      "articleId": "string",
      "title": "string",
      "severity": "High" | "Medium" | "Low",
      "reason": "string - specific reason this article may be outdated",
      "suggestedFix": "string - concrete action to refresh"
    }
  ],
  "contradictions": [
    {
      "articleAId": "string",
      "articleATitle": "string",
      "articleBId": "string",
      "articleBTitle": "string",
      "conflictExplanation": "string - specific description of the contradiction"
    }
  ],
  "contentGaps": [
    {
      "suggestedTitle": "string",
      "gapRationale": "string - why readers need this based on existing posts",
      "outline": ["string", "string", "string", "string", "string"]
    }
  ]
}

No markdown, no explanation, no extra text. Only the JSON object.`;
}

/* ------------------------------------------------------------------ */
/*  Retry Helper                                                      */
/* ------------------------------------------------------------------ */

function isTransientError(err: unknown): boolean {
  if (err instanceof Error) {
    const message = err.message.toLowerCase();
    return (
      message.includes("503") ||
      message.includes("unavailable") ||
      message.includes("rate limit") ||
      message.includes("429") ||
      message.includes("high demand") ||
      message.includes("rate_limit_exceeded")
    );
  }
  return false;
}

async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries = 3,
  baseDelayMs = 2000
): Promise<T> {
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      
      if (attempt === maxRetries || !isTransientError(err)) {
        throw lastError;
      }
      
      const delay = baseDelayMs * Math.pow(2, attempt);
      console.warn(`[Content Audit] Transient error (attempt ${attempt + 1}/${maxRetries + 1}), retrying in ${delay}ms:`, lastError.message);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  throw lastError;
}

/* ------------------------------------------------------------------ */
/*  Core Audit Logic                                                  */
/* ------------------------------------------------------------------ */

export async function runContentAudit(forceRefresh = false): Promise<ContentAuditReport> {
  // Check cache first
  if (!forceRefresh) {
    const cached = loadCache();
    if (cached) {
      console.log("[Content Audit] Using cached report from", cached.lastRunAt);
      return cached.report;
    }
  }

  const client = getAIClient();
  if (!client) {
    throw new Error("Gemini API not available");
  }

  const articles = prepareAllArticles();
  
  if (articles.length < 3) {
    throw new Error("Need at least 3 articles for meaningful audit");
  }

  const prompt = buildAuditPrompt(articles);

  try {
    console.log("[Content Audit] Calling Gemini for content audit...");
    
    // Use retry wrapper for transient errors
    const response = await withRetry(async () => {
      return await client.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.2,
          maxOutputTokens: 8192,
        },
      });
    });

    const text = response.text?.trim();
    if (!text) {
      throw new Error("Empty response from Gemini");
    }

    let report: ContentAuditReport;
    try {
      report = JSON.parse(text);
    } catch (parseErr) {
      console.error("[Content Audit] Failed to parse Gemini response:", text);
      throw parseErr;
    }

    // Validate required fields
    if (!report.summary || !report.staleArticles || !report.contradictions || !report.contentGaps) {
      throw new Error("Invalid audit report structure");
    }

    // Add generatedAt timestamp
    const finalReport: ContentAuditReport = {
      ...report,
      generatedAt: new Date().toISOString(),
    };

    // Save to cache
    saveCache({
      report: finalReport,
      lastRunAt: new Date().toISOString(),
    });

    console.log("[Content Audit] Audit complete and cached");
    return finalReport;

  } catch (err) {
    console.error("[Content Audit] Generation failed:", err);
    throw err;
  }
}

export async function getCachedAudit(): Promise<ContentAuditReport | null> {
  const cached = loadCache();
  return cached?.report || null;
}

export async function getLastRunTime(): Promise<string | null> {
  const cached = loadCache();
  return cached?.lastRunAt || null;
}

export function clearCache(): void {
  try {
    if (fs.existsSync(CACHE_FILE)) {
      fs.unlinkSync(CACHE_FILE);
    }
  } catch (err) {
    console.warn("[Content Audit] Failed to clear cache:", err);
  }
}