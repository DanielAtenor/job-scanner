/**
 * RemoteOK Job Provider
 * Scrapes RemoteOK static HTML (friendly to scrapers)
 */

import axios from 'axios';
import { IJobProvider, JobProviderError } from './job-provider.interface';
import { RawJobData, SearchRequest } from '../types';

export class RemoteOKProvider implements IJobProvider {
  name = 'RemoteOK';
  private baseUrl = 'https://remoteok.com/api';

  async searchJobs(params: SearchRequest): Promise<RawJobData[]> {
    try {
      const response = await axios.get(`${this.baseUrl}/jobs`, {
        timeout: 10000,
      });

      return this.filterAndParseResults(response.data, params);
    } catch (error) {
      throw new JobProviderError(
        this.name,
        error as Error,
        'Failed to search RemoteOK'
      );
    }
  }

  async validateCredentials(): Promise<boolean> {
    // RemoteOK has no auth required
    return true;
  }

  private filterAndParseResults(
    data: any[],
    params: SearchRequest
  ): RawJobData[] {
    if (!Array.isArray(data)) {
      return [];
    }

    const jobTitleLower = params.jobTitle.toLowerCase();
    const companyLower = params.company?.toLowerCase() || '';
    const toolsLower = params.tools?.map((t) => t.toLowerCase()) || [];

    return data
      .filter((job) => {
        // Filter by title
        if (!job.title?.toLowerCase().includes(jobTitleLower)) {
          return false;
        }

        // Filter by company if specified
        if (companyLower && !job.company?.toLowerCase().includes(companyLower)) {
          return false;
        }

        // Filter by tools if specified
        if (toolsLower.length > 0) {
          const description = (job.description || '').toLowerCase();
          const tags = (job.tags || []).map((t: string) => t.toLowerCase());
          const hasTools = toolsLower.some(
            (tool) =>
              description.includes(tool) || tags.some((t) => t.includes(tool))
          );
          if (!hasTools) return false;
        }

        // Filter by location if specified
        if (params.locations.length > 0) {
          const locationMatch = params.locations.some((loc) =>
            (job.location || '').toLowerCase().includes(loc.toLowerCase())
          );
          if (!locationMatch && !job.location?.toLowerCase().includes('remote')) {
            return false;
          }
        }

        return true;
      })
      .map((job) => ({
        company: job.company || 'Unknown',
        jobTitle: job.title || '',
        location: job.location || 'Remote',
        description: job.description || '',
        date: new Date(job.date || job.created),
        sourceUrl: job.url || `https://remoteok.com/remote-jobs/${job.id}`,
        platform: 'RemoteOK',
      }));
  }
}
