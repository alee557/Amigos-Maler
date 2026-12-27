export function quickQuoteAvailable() {
  return process.env.QUICK_QUOTE_APPROVED === "true"
    || process.env.NODE_ENV === "development" && process.env.QUICK_QUOTE_DRAFT_PREVIEW === "true";
}
