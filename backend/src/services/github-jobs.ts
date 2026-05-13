/**
 * GitHub Jobs Provider
 * Uses GitHub Jobs API (note: GitHub Jobs has been archived but API still works)
 */

import axios from 'axios';
import { IJobProvider, JobProviderError } from './job-provider.interface';
import { RawJobData, SearchRequest } from '../types';

export class GitHubJobsProvider implements IJobProvider {
  name = 'GitHub Jobs';
  private baseUrl = 'https://jobs.github.com/positions.json';

  async searchJobs(params: SearchRequest): Promise<RawJobData[]> {
    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          description: params.jobTitle,
          location: params.locations[0] || '',
          full_time: true,
        },
        timeout: 10000,
      });

      return this.parseResults(response.data, params);
    } catch (error) {
      throw new JobProviderError(
        this.name,
        error as Error,
        'Failed to search GitHub Jobs'
      );
    }
  }

  async validateCredentials(): Promise<boolean> {
    // GitHub Jobs API requires no credentials
    return true;
  }

  private parseResults(
    data: any[],
    params: SearchRequest
  ): RawJobData[] {
    if (!Array.isArray(data)) {
      return [];
    }

    const companyLower = params.company?.toLowerCase() || '';
    const toolsLower = params.tools?.map((t) => t.toLowerCase()) || [];

    return data
      .filter((job) => {
        // Filter by company if specified
        if (companyLower && !job.company?.toLowerCase().includes(companyLower)) {
          return false;
        }

        // Filter by tools if specified
        if (toolsLower.length > 0) {
          const description = (job.description || '').toLowerCase();
          const hasTools = toolsLower.some((tool) =>
            description.includes(tool)
          );
          if (!hasTools) return false;
        }

        return true;
      })
      .map((job) => ({
        company: job.company || 'Unknown',
        jobTitle: job.title || '',
        location: job.location || 'Remote',
        description: job.description || '',
        date: new Date(job.created_at),
        sourceUrl: job.url || '',
        platform: 'GitHub Jobs',
      }));
  }
}
