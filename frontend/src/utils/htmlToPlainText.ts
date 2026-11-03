/**
 * Converts rich-text HTML stored in an address field to plain text.
 * DOMParser parses into an inert document; React then renders the result as text.
 */
export function htmlToPlainText(value: string | null | undefined): string {
  if (!value) return "";

  const parsed = new DOMParser().parseFromString(value, "text/html");
  return (parsed.body.textContent || "").replace(/\\s+/g, " ").trim();
}
