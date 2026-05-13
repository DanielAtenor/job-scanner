/**
 * Job Provider Interface - All job sources must implement this
 */

import { RawJobData, SearchRequest } from './types';

export interface IJobProvider {
  name: string;
  searchJobs(params: SearchRequest): Promise<RawJobData[]>;
  validateCredentials(): Promise<boolean>;
}

export class JobProviderError extends Error {
  constructor(
    public provider: string,
    public originalError: Error,
    message?: string
  ) {
    super(message || `Error in ${provider}: ${originalError.message}`);
  }
}
