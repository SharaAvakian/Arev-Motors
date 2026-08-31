/**
 * Display-layer formatting for values that come out of the database in
 * whatever case they were entered in (model names, colors, status codes
 * are all stored lowercase). These only ever run on values right before
 * they're rendered, the stored data itself is never touched, so this is
 * safe to apply anywhere the same field shows up without risking a
 * write path anywhere.
 */

const SMALL_WORDS = new Set(["of", "the", "and", "a", "an", "in", "on", "for"]);

export function titleCase(value: string): string {
  if (!value) return value;
  return value
    .split(" ")
    .map((word, i) => {
      if (!word) return word;
      // Keep an already-uppercase brand-style token as-is (e.g. an "ID"
      // or "GT" trim code) instead of forcing it down to one capital.
      if (word === word.toUpperCase() && word.length > 1) return word;
      if (i > 0 && SMALL_WORDS.has(word.toLowerCase())) return word.toLowerCase();
      return word[0].toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
}

export function formatStatus(status: string): string {
  return titleCase(status.replace(/_/g, " "));
}
