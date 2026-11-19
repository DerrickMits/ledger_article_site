/**
 * Admin authentication utilities.
 * Protects admin routes with a secret key.
 */

export function verifyAdminSecret(secret: string | null): boolean {
  if (!secret) return false;
  const validSecret = process.env.ADMIN_SECRET;
  if (!validSecret) {
    console.warn("[Admin Auth] ADMIN_SECRET not configured");
    return false;
  }
  return secret === validSecret;
}

export function getAdminSecretFromHeaders(
  headers: Headers
): string | null {
  // Check Authorization header (Bearer token)
  const authHeader = headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }
  
  // Check custom header
  return headers.get("x-admin-secret");
}

export function getAdminSecretFromCookies(
  cookieHeader: string | null
): string | null {
  if (!cookieHeader) return null;
  
  const cookies = cookieHeader.split(";").map(c => c.trim());
  for (const cookie of cookies) {
    if (cookie.startsWith("admin_secret=")) {
      return cookie.slice("admin_secret=".length);
    }
  }
  return null;
}

export function createUnauthorizedResponse(): Response {
  return new Response(
    JSON.stringify({ error: "Unauthorized: Invalid or missing admin secret" }),
    {
      status: 401,
      headers: { "Content-Type": "application/json" },
    }
  );
}