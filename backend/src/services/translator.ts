/**
 * Translation Service
 * Uses Google Translate API to translate job descriptions
 */

import axios from 'axios';
import { TranslationResult } from '../types';

export class TranslatorService {
  private apiKey: string;
  private baseUrl = 'https://translation.googleapis.com/language/translate/v2';
  private cache = new Map<string, TranslationResult>();

  constructor() {
    this.apiKey = process.env.GOOGLE_TRANSLATE_API_KEY || '';
  }

  async translateToEnglish(text: string, sourceLanguage?: string): Promise<TranslationResult> {
    // Check cache first
    const cacheKey = `${text.substring(0, 50)}-${sourceLanguage || 'auto'}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    try {
      // If no API key, return as-is (fallback)
      if (!this.apiKey) {
        console.warn('Google Translate API key not configured, returning original text');
        return {
          originalText: text,
          translatedText: text,
          sourceLanguage: sourceLanguage || 'unknown',
          targetLanguage: 'en',
        };
      }

      const response = await axios.post(
        this.baseUrl,
        {
          q: text.substring(0, 5000), // Limit to 5000 chars per API limits
          target: 'en',
          source: sourceLanguage || 'auto',
          format: 'text',
        },
        {
          params: { key: this.apiKey },
          timeout: 10000,
        }
      );

      const translatedText =
        response.data?.data?.translations?.[0]?.translatedText || text;
      const detectedLanguage =
        response.data?.data?.translations?.[0]?.detectedSourceLanguage ||
        sourceLanguage ||
        'unknown';

      const result: TranslationResult = {
        originalText: text,
        translatedText,
        sourceLanguage: detectedLanguage,
        targetLanguage: 'en',
      };

      this.cache.set(cacheKey, result);
      return result;
    } catch (error) {
      console.error('Translation error:', error);
      // Return original text on error
      return {
        originalText: text,
        translatedText: text,
        sourceLanguage: sourceLanguage || 'unknown',
        targetLanguage: 'en',
      };
    }
  }

  clearCache(): void {
    this.cache.clear();
  }
}
