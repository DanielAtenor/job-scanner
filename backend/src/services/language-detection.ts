/**
 * Language Detection Service
 * Detects language of text using compromise library and heuristics
 */

import compromise from 'compromise';
import { LanguageDetectionResult } from '../types';

export class LanguageDetectionService {
  private languagePatterns = new Map<string, RegExp>([
    ['nl', /\b(het|de|een|is|van|en|in|te|op|aan|dat|dit|voor)\b/gi],
    ['de', /\b(der|die|und|in|ist|von|zu|das|mit|sich|des|auf)\b/gi],
    ['fr', /\b(le|de|un|est|et|en|a|il|qui|ne|pour|ce|pas)\b/gi],
    ['es', /\b(el|de|que|la|y|en|es|por|con|a|se|del|un|los)\b/gi],
    ['it', /\b(il|di|da|un|e|a|in|che|è|si|con|per|è|dei)\b/gi],
    ['pt', /\b(o|de|que|a|e|para|em|um|é|por|uma|os|com)\b/gi],
    ['ru', /[а-яА-ЯёЁ]/g],
    ['ja', /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/g],
    ['zh', /[\u4E00-\u9FFF]/g],
    ['ko', /[\uAC00-\uD7AF]/g],
    ['ar', /[\u0600-\u06FF]/g],
  ]);

  detectLanguage(text: string): LanguageDetectionResult {
    if (!text || text.length === 0) {
      return { language: 'unknown', confidence: 0 };
    }

    // Check character-based patterns first (for non-Latin scripts)
    for (const [lang, pattern] of this.languagePatterns) {
      const matches = text.match(pattern);
      if (matches && matches.length > 5) {
        const confidence = Math.min(100, (matches.length / text.length) * 100);
        return { language: lang, confidence };
      }
    }

    // Default to English detection using word patterns
    const enPatterns = /\b(the|is|a|and|or|in|on|at|to|for|of|be|have|this|that|with|from|it)\b/gi;
    const enMatches = text.match(enPatterns) || [];
    const enConfidence = (enMatches.length / (text.split(/\s+/).length || 1)) * 100;

    if (enConfidence > 10) {
      return { language: 'en', confidence: Math.min(100, enConfidence) };
    }

    // Fallback: assume English if no strong indicators
    return { language: 'en', confidence: 50 };
  }

  isEnglish(text: string): boolean {
    const result = this.detectLanguage(text);
    return result.language === 'en' && result.confidence > 30;
  }

  getLanguageName(code: string): string {
    const names: Record<string, string> = {
      en: 'English',
      nl: 'Dutch',
      de: 'German',
      fr: 'French',
      es: 'Spanish',
      it: 'Italian',
      pt: 'Portuguese',
      ru: 'Russian',
      ja: 'Japanese',
      zh: 'Chinese',
      ko: 'Korean',
      ar: 'Arabic',
      unknown: 'Unknown',
    };
    return names[code] || code;
  }
}
