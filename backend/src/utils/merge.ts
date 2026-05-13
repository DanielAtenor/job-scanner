/**
 * Job Merge Utility
 * Merges and sorts job results
 */

import { JobResult } from '../types';

export class MergeService {
  /**
   * Merge multiple job lists with sorting
   * Sort by: Date (DESC), Title (ASC), Company (ASC)
   */
  merge(...jobLists: JobResult[][]): JobResult[] {
    const merged = jobLists.flat();

    return merged.sort((a, b) => {
      // Sort by date (newest first)
      const dateComparison = b.date.getTime() - a.date.getTime();
      if (dateComparison !== 0) {
        return dateComparison;
      }

      // Then by title (alphabetically)
      const titleComparison = a.jobTitle.localeCompare(b.jobTitle);
      if (titleComparison !== 0) {
        return titleComparison;
      }

      // Then by company (alphabetically)
      return a.company.localeCompare(b.company);
    });
  }

  /**
   * Paginate job results
   */
  paginate(jobs: JobResult[], pageSize: number, pageNumber: number): JobResult[] {
    const startIndex = (pageNumber - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return jobs.slice(startIndex, endIndex);
  }

  /**
   * Filter jobs by criteria
   */
  filter(
    jobs: JobResult[],
    filters: {
      company?: string;
      jobTitle?: string;
      location?: string;
      minSalary?: number;
      maxSalary?: number;
      contractTypes?: string[];
      platforms?: string[];
      languages?: string[];
      englishFriendlyOnly?: boolean;
    }
  ): JobResult[] {
    return jobs.filter((job) => {
      if (filters.company && !job.company.toLowerCase().includes(filters.company.toLowerCase())) {
        return false;
      }

      if (filters.jobTitle && !job.jobTitle.toLowerCase().includes(filters.jobTitle.toLowerCase())) {
        return false;
      }

      if (filters.location && !job.location.toLowerCase().includes(filters.location.toLowerCase())) {
        return false;
      }

      if (filters.minSalary && job.salaryRange && job.salaryRange.min < filters.minSalary) {
        return false;
      }

      if (filters.maxSalary && job.salaryRange && job.salaryRange.max > filters.maxSalary) {
        return false;
      }

      if (filters.contractTypes && !filters.contractTypes.includes(job.contractType)) {
        return false;
      }

      if (filters.platforms && !filters.platforms.includes(job.platform)) {
        return false;
      }

      if (filters.languages && !filters.languages.includes(job.language)) {
        return false;
      }

      if (filters.englishFriendlyOnly && !job.englishFriendly) {
        return false;
      }

      return true;
    });
  }

  /**
   * Group jobs by a specific field
   */
  groupBy(
    jobs: JobResult[],
    field: keyof JobResult
  ): Record<string, JobResult[]> {
    const grouped: Record<string, JobResult[]> = {};

    for (const job of jobs) {
      const key = String(job[field]);
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(job);
    }

    return grouped;
  }
}
