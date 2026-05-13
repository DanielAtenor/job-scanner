/**
 * Generic Portal Job Provider
 * Handles scraping of custom job portals like twente.com
 */

import axios from 'axios';
import { JSDOM } from 'jsdom';
import { IJobProvider, JobProviderError } from './job-provider.interface';
import { RawJobData, SearchRequest } from '../types';

export class PortalProvider implements IJobProvider {
  name = 'Job Portals';
  private portals = [
    {
      name: 'Twente',
      url: 'https://twente.com/en/job-portal/',
      jobSelector: '.job-listing',
      titleSelector: '.job-title',
      companySelector: '.company-name',
      descriptionSelector: '.job-description',
      locationSelector: '.location',
    },
  ];

  async searchJobs(params: SearchRequest): Promise<RawJobData[]> {
    try {
      const allJobs: RawJobData[] = [];

      for (const portal of this.portals) {
        const portalJobs = await this.scrapePortal(portal, params);
        allJobs.push(...portalJobs);
      }

      return allJobs;
    } catch (error) {
      throw new JobProviderError(
        this.name,
        error as Error,
        'Failed to search job portals'
      );
    }
  }

  async validateCredentials(): Promise<boolean> {
    // No credentials required
    return true;
  }

  private async scrapePortal(
    portal: any,
    params: SearchRequest
  ): Promise<RawJobData[]> {
    try {
      const response = await axios.get(portal.url, {
        timeout: 10000,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      });

      const dom = new JSDOM(response.data);
      const document = dom.window.document;
      const jobs: RawJobData[] = [];

      const jobElements = document.querySelectorAll(portal.jobSelector);

      jobElements.forEach((element) => {
        try {
          const title =
            element.querySelector(portal.titleSelector)?.textContent || '';
          const company =
            element.querySelector(portal.companySelector)?.textContent ||
            'Unknown';
          const description =
            element.querySelector(portal.descriptionSelector)?.textContent || '';
          const location =
            element.querySelector(portal.locationSelector)?.textContent || '';
          const sourceUrl = element.getAttribute('href') || portal.url;

          // Simple keyword filtering
          const titleLower = title.toLowerCase();
          const descLower = description.toLowerCase();
          const jobTitleLower = params.jobTitle.toLowerCase();

          if (
            !titleLower.includes(jobTitleLower) &&
            !descLower.includes(jobTitleLower)
          ) {
            return;
          }

          jobs.push({
            company,
            jobTitle: title,
            location,
            description,
            date: new Date(),
            sourceUrl,
            platform: portal.name,
          });
        } catch (e) {
          // Skip individual parsing errors
        }
      });

      return jobs;
    } catch (error) {
      console.error(`Error scraping ${portal.name}:`, error);
      return [];
    }
  }
}
