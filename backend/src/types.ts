/**
 * Core types for Job Scanner application
 */

export interface SearchRequest {
  company?: string;
  jobTitle: string;
  description?: string;
  locations: string[];
  tools?: string[];
  platforms: string[];
  minDate?: Date;
}

export interface JobResult {
  id: string;
  company: string;
  jobTitle: string;
  location: string;
  tools: string[];
  platform: string;
  date: Date;

  // Enriched fields
  fullDescription: string;
  salaryRange?: {
    min: number;
    max: number;
    currency: string;
  };
  contractType: 'permanent' | 'contract' | 'temporary' | 'unknown';
  language: string;
  englishFriendly: boolean;
  glassdoorRating?: {
    score: number;
    reviewCount: number;
  };

  // Meta
  sourceUrl: string;
  fetchedAt: Date;
}

export interface RawJobData {
  company: string;
  jobTitle: string;
  location: string;
  description: string;
  date: Date;
  sourceUrl: string;
  platform: string;
}

export interface GlassdoorRating {
  companyName: string;
  score: number;
  reviewCount: number;
  cached: boolean;
}

export interface LanguageDetectionResult {
  language: string;
  confidence: number;
}

export interface TranslationResult {
  originalText: string;
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
}
