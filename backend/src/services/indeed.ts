/**
 * Indeed Job Provider
 * Uses Indeed's official Publisher API
 */

import axios from 'axios';
import { IJobProvider, JobProviderError } from './job-provider.interface';
import { RawJobData, SearchRequest } from '../types';

export class IndeedProvider implements IJobProvider {
  name = 'Indeed';
  private apiKey: string;
  private publisherId: string;
  private baseUrl = 'https://api.adzuna.com/v1/api/jobs/gb/search';

  constructor() {
    this.apiKey = process.env.INDEED_API_KEY || '';
    this.publisherId = process.env.INDEED_PUBLISHER_ID || '';
    if (!this.apiKey) {
      console.warn('Indeed API key not configured');
    }
  }

  async searchJobs(params: SearchRequest): Promise<RawJobData[]> {
    try {
      const query = this.buildQuery(params);
      const response = await axios.get(this.baseUrl, {
        params: {
          app_id: this.publisherId,
          app_key: this.apiKey,
          what: params.jobTitle,
          where: params.locations[0] || 'UK',
          results_per_page: 50,
          ...query,
        },
        timeout: 10000,
      });

      return this.parseResults(response.data, params);
    } catch (error) {
      throw new JobProviderError(
        this.name,
        error as Error,
        'Failed to search Indeed'
      );
    }
  }

  async validateCredentials(): Promise<boolean> {
    return !!(this.apiKey && this.publisherId);
  }

  private buildQuery(params: SearchRequest): Record<string, string | number> {
    const query: Record<string, string | number> = {};

    if (params.company) {
      query.company = params.company;
    }

    if (params.minDate) {
      const days = Math.floor(
        (Date.now() - params.minDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      query.max_days_old = Math.max(1, days);
    }

    return query;
  }

  private parseResults(data: any, params: SearchRequest): RawJobData[] {
    if (!data.results || !Array.isArray(data.results)) {
      return [];
    }

    return data.results.map((job: any) => ({
      company: job.company || 'Unknown',
      jobTitle: job.title || '',
      location: job.location?.display_name || params.locations[0] || '',
      description: job.description || '',
      date: new Date(job.created),
      sourceUrl: job.redirect_url || '',
      platform: 'Indeed',
    }));
  }
}
