/**
 * PII (Personally Identifiable Information) redaction utility
 *
 * Redacts sensitive data before sending to LLM providers to protect customer privacy.
 * The LLM only needs to understand the structure of the order, not the actual PII.
 */

// PII detection patterns
const PII_PATTERNS: Record<string, RegExp> = {
  // Email addresses
  email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,

  // Phone numbers (US/international formats)
  phone: /\b(?:\+?1[-.\s]?)?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}\b/g,

  // Credit card numbers (with or without separators)
  creditCard: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g,

  // US/EU street addresses (street number + street name + type)
  address:
    /\b\d+\s+[\w\s]+(?:street|st|avenue|ave|road|rd|boulevard|blvd|drive|dr|lane|ln|way|court|ct|place|pl)\.?\b/gi,
};

/**
 * Redact PII from text by replacing sensitive patterns with redaction markers.
 *
 * @param text - The text to redact PII from
 * @returns The text with PII replaced by [REDACTED_TYPE] markers
 *
 * @example
 * piiRedact("Contact me at john@example.com or 555-123-4567")
 * // Returns: "Contact me at [REDACTED_EMAIL] or [REDACTED_PHONE]"
 */
export function piiRedact(text: string): string {
  let redacted = text;

  for (const [type, pattern] of Object.entries(PII_PATTERNS)) {
    // Reset lastIndex for global regex patterns
    pattern.lastIndex = 0;
    redacted = redacted.replace(pattern, `[REDACTED_${type.toUpperCase()}]`);
  }

  return redacted;
}
