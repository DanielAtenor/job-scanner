/**
 * Salary Extraction Utility
 * Extracts salary ranges from job descriptions
 */

export class SalaryExtractionService {
  /**
   * Extract salary range from job description
   * Supports formats like: "$50k-$70k", "€40,000-€60,000", "50000-70000"
   */
  extractSalaryRange(
    description: string
  ): { min: number; max: number; currency: string } | null {
    if (!description) {
      return null;
    }

    // Pattern for currency-based salaries: $50k, €40,000, etc.
    const currencyPattern =
      /(\$|€|£|¥|₹|CHF|SEK|NOK|DKK|EUR|GBP|USD|JPY|INR)\s*[\d,]+(?:k|K|,000)?\s*[-–]\s*[\d,]+(?:k|K|,000)?/g;

    const matches = description.match(currencyPattern);
    if (!matches || matches.length === 0) {
      // Try plain number pattern
      return this.extractPlainNumberRange(description);
    }

    const match = matches[0];
    const currency = this.extractCurrency(match);
    const numbers = this.extractNumbers(match);

    if (numbers.length >= 2) {
      return {
        min: Math.min(...numbers),
        max: Math.max(...numbers),
        currency: currency,
      };
    }

    return null;
  }

  /**
   * Extract plain number ranges (without currency)
   */
  private extractPlainNumberRange(
    description: string
  ): { min: number; max: number; currency: string } | null {
    const numberPattern = /\d{5,}\s*[-–]\s*\d{5,}/g;
    const matches = description.match(numberPattern);

    if (!matches || matches.length === 0) {
      return null;
    }

    const numbers = this.extractNumbers(matches[0]);
    if (numbers.length >= 2) {
      return {
        min: Math.min(...numbers),
        max: Math.max(...numbers),
        currency: 'USD', // Default assumption
      };
    }

    return null;
  }

  /**
   * Extract currency code from string
   */
  private extractCurrency(str: string): string {
    const currencyMap: Record<string, string> = {
      $: 'USD',
      '€': 'EUR',
      '£': 'GBP',
      '¥': 'JPY',
      '₹': 'INR',
      CHF: 'CHF',
      SEK: 'SEK',
      NOK: 'NOK',
      DKK: 'DKK',
      EUR: 'EUR',
      GBP: 'GBP',
      USD: 'USD',
      JPY: 'JPY',
      INR: 'INR',
    };

    for (const [symbol, code] of Object.entries(currencyMap)) {
      if (str.includes(symbol)) {
        return code;
      }
    }

    return 'USD'; // Default
  }

  /**
   * Extract all numbers from a string
   */
  private extractNumbers(str: string): number[] {
    const numbers: number[] = [];
    const numberPattern = /\d+(?:[.,]\d+)?/g;
    const matches = str.match(numberPattern);

    if (matches) {
      for (const match of matches) {
        // Remove commas and periods used as thousand separators
        const cleaned = match.replace(/[.,]/g, '');
        const num = parseInt(cleaned, 10);
        if (!isNaN(num)) {
          numbers.push(num);
        }
      }
    }

    return numbers;
  }
}
