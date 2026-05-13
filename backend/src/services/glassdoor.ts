/**
 * Glassdoor Rating Service
 * Looks up company ratings from Glassdoor and caches results
 */

import axios from 'axios';
import { GlassdoorRating } from '../types';

export class GlassdoorService {
  private cache = new Map<string, GlassdoorRating & { timestamp: number }>();
  private cacheExpiration = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds
  private baseUrl = 'https://www.glassdoor.com';

  async getCompanyRating(companyName: string): Promise<GlassdoorRating | null> {
    // Check cache first
    const cached = this.cache.get(companyName.toLowerCase());
    if (cached && Date.now() - cached.timestamp < this.cacheExpiration) {
      return {
        companyName: cached.companyName,
        score: cached.score,
        reviewCount: cached.reviewCount,
        cached: true,
      };
    }

    try {
      // Note: Glassdoor doesn't have a free public API
      // This is a placeholder implementation
      // In production, you would either:
      // 1. Use web scraping with Playwright (more complex)
      // 2. Use a third-party API that aggregates Glassdoor data
      // 3. Call Glassdoor's unofficial endpoints with proper rate limiting

      // For now, return null to indicate no data available
      return null;
    } catch (error) {
      console.error('Glassdoor lookup error:', error);
      return null;
    }
  }

  // Mock implementation for testing - returns dummy data
  async getCompanyRatingMock(companyName: string): Promise<GlassdoorRating | null> {
    // This is a placeholder; in production, integrate with actual Glassdoor data
    const mockRatings: Record<string, GlassdoorRating> = {
      google: { companyName: 'Google', score: 4.4, reviewCount: 15234, cached: false },
      microsoft: { companyName: 'Microsoft', score: 4.3, reviewCount: 12456, cached: false },
      amazon: { companyName: 'Amazon', score: 3.8, reviewCount: 18923, cached: false },
      apple: { companyName: 'Apple', score: 4.2, reviewCount: 9876, cached: false },
    };

    const key = companyName.toLowerCase();
    const result = mockRatings[key];

    if (result) {
      this.cache.set(key, { ...result, timestamp: Date.now() });
      return result;
    }

    return null;
  }

  clearCache(): void {
    this.cache.clear();
  }

  getCacheSize(): number {
    return this.cache.size;
  }
}
