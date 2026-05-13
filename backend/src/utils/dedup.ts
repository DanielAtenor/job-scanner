/**
 * Deduplication Utility
 * Removes duplicate job listings based on title, company, and URL
 */

import crypto from 'crypto';
import { JobResult } from '../types';

export class DeduplicationService {
  /**
   * Generate a unique hash for a job based on title, company, and URL
   */
  generateJobHash(jobTitle: string, company: string, sourceUrl: string): string {
    const input = `${jobTitle.toLowerCase().trim()}|${company
      .toLowerCase()
      .trim()}|${sourceUrl}`;
    return crypto.createHash('md5').update(input).digest('hex');
  }

  /**
   * Deduplicate job results by keeping the latest entry for each unique job
   */
  deduplicate(jobs: JobResult[]): JobResult[] {
    const jobMap = new Map<string, JobResult>();

    for (const job of jobs) {
      const hash = this.generateJobHash(job.jobTitle, job.company, job.sourceUrl);

      const existing = jobMap.get(hash);
      if (!existing || job.fetchedAt > existing.fetchedAt) {
        jobMap.set(hash, job);
      }
    }

    return Array.from(jobMap.values());
  }

  /**
   * Find duplicate jobs in a list
   */
  findDuplicates(jobs: JobResult[]): JobResult[][] {
    const jobMap = new Map<string, JobResult[]>();

    for (const job of jobs) {
      const hash = this.generateJobHash(job.jobTitle, job.company, job.sourceUrl);
      if (!jobMap.has(hash)) {
        jobMap.set(hash, []);
      }
      jobMap.get(hash)!.push(job);
    }

    return Array.from(jobMap.values()).filter((group) => group.length > 1);
  }

  /**
   * Merge two job lists, deduplicating in the process
   */
  mergeAndDeduplicate(existingJobs: JobResult[], newJobs: JobResult[]): JobResult[] {
    const combined = [...existingJobs, ...newJobs];
    return this.deduplicate(combined);
  }
}
