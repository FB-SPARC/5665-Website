/**
 * Validate a user-controlled URL before rendering as an <a href>.
 *
 * Admins enter URLs through the CMS (sponsor websites, resource links, social
 * URLs, etc.). Without scheme validation, an admin or attacker with admin
 * access can store `javascript:alert(...)` and trigger XSS on every visitor
 * who clicks the link. This helper only allows safe link schemes.
 *
 * Returns `undefined` if the URL is empty or uses a disallowed scheme — pass
 * the result straight to `<a href={safeExternalHref(...)}>` and guard the
 * link's existence with a conditional render.
 */
export function safeExternalHref(
  url: string | null | undefined,
): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  // Allow only http(s), mailto, and tel. Reject javascript:, data:, etc.
  if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) return trimmed;
  // Allow protocol-relative (//example.com) and root-relative (/foo) paths
  if (trimmed.startsWith("//") || trimmed.startsWith("/")) return trimmed;
  return undefined;
}
