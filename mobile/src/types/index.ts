/**
 * Mobile App Types
 */

export interface JobSearchParams {
  company?: string;
  jobTitle: string;
  description?: string;
  locations: string[];
  tools?: string[];
  platforms: string[];
  minDate?: Date;
}

export interface JobListing {
  id: string;
  company: string;
  jobTitle: string;
  location: string;
  tools: string[];
  platform: string;
  date: Date;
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
  sourceUrl: string;
  fetchedAt: Date;
}

export interface SearchHistory {
  id: string;
  config: JobSearchParams;
  timestamp: Date;
}

export interface AppSettings {
  notificationsEnabled: boolean;
  darkMode: boolean;
  defaultPlatforms: string[];
  defaultLocations: string[];
  language: string;
}
