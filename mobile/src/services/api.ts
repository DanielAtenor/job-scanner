/**
 * Cloud Function API Service
 */

import axios, { AxiosInstance } from 'axios';
import { JobSearchParams, JobListing } from '../types';

class CloudFunctionService {
  private api: AxiosInstance;
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.EXPO_PUBLIC_CLOUD_FUNCTION_URL || '';

    this.api = axios.create({
      baseURL: this.baseUrl,
      timeout: 60000, // 60 seconds
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async search(params: JobSearchParams): Promise<{
    success: boolean;
    count: number;
    results: JobListing[];
  }> {
    try {
      console.log('Calling search endpoint with params:', params);

      const response = await this.api.post('/search', params);

      console.log('Search response:', response.data);

      return response.data;
    } catch (error) {
      console.error('Search API error:', error);
      throw error;
    }
  }

  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    try {
      const response = await this.api.get('/health');
      return response.data;
    } catch (error) {
      console.error('Health check error:', error);
      throw error;
    }
  }
}

export const cloudFunctionService = new CloudFunctionService();
