/**
 * Contract Type Detection Utility
 * Detects contract type from job description
 */

export class ContractTypeDetectionService {
  /**
   * Detect contract type from job description
   */
  detectContractType(description: string): 'permanent' | 'contract' | 'temporary' | 'unknown' {
    if (!description) {
      return 'unknown';
    }

    const descLower = description.toLowerCase();

    // Check for permanent
    if (
      /\bpermanent|full-time|full time|fulltime|ongoing|indefinite|permanent position\b/i.test(
        descLower
      )
    ) {
      return 'permanent';
    }

    // Check for contract
    if (
      /\bcontract|fixed-term|fixed term|contractual|contractor\b/i.test(descLower)
    ) {
      return 'contract';
    }

    // Check for temporary
    if (
      /\btemporary|temp|short-term|short term|seasonal|interim\b/i.test(
        descLower
      )
    ) {
      return 'temporary';
    }

    // If no match but mentions "full-time", default to permanent
    if (/\bfull-time|full time\b/i.test(descLower)) {
      return 'permanent';
    }

    return 'unknown';
  }
}
