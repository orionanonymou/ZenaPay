/** Keep PostgREST .or() values from injecting filter syntax. */
export function safeSearch(value: string | undefined, maxLength = 120) {
  const normalized = value?.trim().slice(0, maxLength).replace(/[^\p{L}\p{N} @_+-]/gu, " ").replace(/\s+/g, " ").trim();
  return normalized || undefined;
}
