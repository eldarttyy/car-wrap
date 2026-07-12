import type { QuoteInput } from "@/lib/validation/quote";

/** Where quote requests are delivered — the address the old "Get a Quote" mailto used. */
export const QUOTE_INBOX = "quotes@nopaintwraps.example";

/**
 * Dev stub, mirroring lib/auth/tokens.ts's email helpers: no real email
 * provider is configured, so a submitted quote is logged to the server
 * terminal instead of being emailed. Wire a real transport (e.g. SendGrid)
 * here for production, keeping the same call site in the server action.
 */
export async function sendQuoteEmail(quote: QuoteInput): Promise<void> {
  if (process.env.NODE_ENV !== "production") {
    console.log(`[dev email] New quote request → ${QUOTE_INBOX}`);
    console.log(JSON.stringify(quote, null, 2));
  }
  // In production this would dispatch an email to QUOTE_INBOX. Left as a stub
  // so the form works end-to-end without inventing unconfigured infrastructure.
}
