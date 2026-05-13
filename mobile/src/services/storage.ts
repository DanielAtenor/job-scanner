/**
 * Local Storage Service
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { JobSearchParams } from '../types';

class StorageService {
  private readonly SEARCHES_KEY = '@job_scanner_searches';
  private readonly SETTINGS_KEY = '@job_scanner_settings';
  private readonly RESULTS_KEY = '@job_scanner_results';

  async getRecentSearches(): Promise<JobSearchParams[]> {
    try {
      const data = await AsyncStorage.getItem(this.SEARCHES_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error retrieving searches:', error);
      return [];
    }
  }

  async saveSearch(search: JobSearchParams): Promise<void> {
    try {
      const searches = await this.getRecentSearches();
      // Add to beginning and limit to 10 recent searches
      const updated = [search, ...searches].slice(0, 10);
      await AsyncStorage.setItem(this.SEARCHES_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Error saving search:', error);
    }
  }

  async clearSearches(): Promise<void> {
    try {
      await AsyncStorage.removeItem(this.SEARCHES_KEY);
    } catch (error) {
      console.error('Error clearing searches:', error);
    }
  }

  async getSettings(): Promise<any> {
    try {
      const data = await AsyncStorage.getItem(this.SETTINGS_KEY);
      return data ? JSON.parse(data) : this.getDefaultSettings();
    } catch (error) {
      console.error('Error retrieving settings:', error);
      return this.getDefaultSettings();
    }
  }

  async saveSettings(settings: any): Promise<void> {
    try {
      await AsyncStorage.setItem(this.SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  }

  async cacheResults(resultId: string, results: any[]): Promise<void> {
    try {
      const cached = await AsyncStorage.getItem(this.RESULTS_KEY);
      const resultCache = cached ? JSON.parse(cached) : {};
      resultCache[resultId] = results;
      await AsyncStorage.setItem(
        this.RESULTS_KEY,
        JSON.stringify(resultCache)
      );
    } catch (error) {
      console.error('Error caching results:', error);
    }
  }

  async getCachedResults(resultId: string): Promise<any[] | null> {
    try {
      const cached = await AsyncStorage.getItem(this.RESULTS_KEY);
      const resultCache = cached ? JSON.parse(cached) : {};
      return resultCache[resultId] || null;
    } catch (error) {
      console.error('Error retrieving cached results:', error);
      return null;
    }
  }

  private getDefaultSettings() {
    return {
      notificationsEnabled: true,
      darkMode: false,
      defaultPlatforms: ['remoteok', 'github-jobs'],
      defaultLocations: [],
      language: 'en',
    };
  }
}

export const storageService = new StorageService();
