/**
 * Main Search Function
 * Orchestrates all job providers and enriches results
 */

import { SearchRequest, JobResult, RawJobData } from '../types';
import { IndeedProvider } from '../services/indeed';
import { RemoteOKProvider } from '../services/remoteok';
import { GitHubJobsProvider } from '../services/github-jobs';
import { PortalProvider } from '../services/portal';
import { IJobProvider, JobProviderError } from '../services/job-provider.interface';
import { TranslatorService } from '../services/translator';
import { LanguageDetectionService } from '../services/language-detection';
import { EnglishCheckService } from '../services/english-check';
import { GlassdoorService } from '../services/glassdoor';
import { DeduplicationService } from '../utils/dedup';
import { MergeService } from '../utils/merge';
import { SalaryExtractionService } from '../utils/salary-extraction';
import { ContractTypeDetectionService } from '../utils/contract-detection';

export class SearchOrchestrator {
  private providers: Map<string, IJobProvider>;
  private translator: TranslatorService;
  private languageDetector: LanguageDetectionService;
  private englishChecker: EnglishCheckService;
  private glassdoorService: GlassdoorService;
  private deduplicator: DeduplicationService;
  private merger: MergeService;
  private salaryExtractor: SalaryExtractionService;
  private contractDetector: ContractTypeDetectionService;

  constructor() {
    this.providers = new Map([
      ['indeed', new IndeedProvider()],
      ['remoteok', new RemoteOKProvider()],
      ['github-jobs', new GitHubJobsProvider()],
      ['portals', new PortalProvider()],
    ]);

    this.translator = new TranslatorService();
    this.languageDetector = new LanguageDetectionService();
    this.englishChecker = new EnglishCheckService();
    this.glassdoorService = new GlassdoorService();
    this.deduplicator = new DeduplicationService();
    this.merger = new MergeService();
    this.salaryExtractor = new SalaryExtractionService();
    this.contractDetector = new ContractTypeDetectionService();
  }

  async search(params: SearchRequest): Promise<JobResult[]> {
    console.log('Starting search with params:', params);

    // Validate input
    if (!params.jobTitle || params.jobTitle.trim() === '') {
      throw new Error('Job title is required');
    }

    if (!params.platforms || params.platforms.length === 0) {
      throw new Error('At least one platform must be selected');
    }

    if (!params.locations || params.locations.length === 0) {
      params.locations = ['']; // Allow empty location for remote jobs
    }

    // Fetch jobs from selected providers
    const rawJobsList: RawJobData[][] = [];
    const errors: JobProviderError[] = [];

    for (const platform of params.platforms) {
      const provider = this.providers.get(platform);
      if (!provider) {
        console.warn(`Provider not found: ${platform}`);
        continue;
      }

      try {
        console.log(`Fetching jobs from ${platform}...`);
        const jobs = await provider.searchJobs(params);
        rawJobsList.push(jobs);
        console.log(`Got ${jobs.length} jobs from ${platform}`);
      } catch (error) {
        console.error(`Error fetching from ${platform}:`, error);
        if (error instanceof JobProviderError) {
          errors.push(error);
        }
      }
    }

    // Merge raw jobs
    const mergedRawJobs = rawJobsList.flat();
    console.log(`Total raw jobs collected: ${mergedRawJobs.length}`);

    if (mergedRawJobs.length === 0) {
      console.warn('No jobs found from any provider');
      return [];
    }

    // Enrich jobs with additional data
    const enrichedJobs = await Promise.all(
      mergedRawJobs.map((rawJob) => this.enrichJob(rawJob))
    );

    console.log(`Enriched ${enrichedJobs.length} jobs`);

    // Deduplicate
    const deduplicated = this.deduplicator.deduplicate(enrichedJobs);
    console.log(`After deduplication: ${deduplicated.length} jobs`);

    // Sort
    const sorted = this.merger.merge(deduplicated);

    return sorted;
  }

  private async enrichJob(rawJob: RawJobData): Promise<JobResult> {
    // Detect language
    const languageDetection = this.languageDetector.detectLanguage(
      rawJob.description
    );

    // Translate if not English
    let fullDescription = rawJob.description;
    if (languageDetection.language !== 'en') {
      const translation = await this.translator.translateToEnglish(
        rawJob.description,
        languageDetection.language
      );
      fullDescription = translation.translatedText;
    }

    // Extract salary range
    const salaryRange = this.salaryExtractor.extractSalaryRange(
      rawJob.description
    );

    // Detect contract type
    const contractType = this.contractDetector.detectContractType(
      rawJob.description
    );

    // Check English friendliness
    const englishFriendly = this.englishChecker.checkEnglishFriendly(
      rawJob.description
    );

    // Get Glassdoor rating (mock for now)
    const glassdoorRating = await this.glassdoorService.getCompanyRatingMock(
      rawJob.company
    );

    // Extract tools from description (basic heuristic)
    const tools = this.extractTools(fullDescription);

    // Generate unique ID
    const id = this.deduplicator.generateJobHash(
      rawJob.jobTitle,
      rawJob.company,
      rawJob.sourceUrl
    );

    return {
      id,
      company: rawJob.company,
      jobTitle: rawJob.jobTitle,
      location: rawJob.location,
      tools,
      platform: rawJob.platform,
      date: rawJob.date,
      fullDescription,
      salaryRange,
      contractType,
      language: languageDetection.language,
      englishFriendly,
      glassdoorRating: glassdoorRating || undefined,
      sourceUrl: rawJob.sourceUrl,
      fetchedAt: new Date(),
    };
  }

  private extractTools(description: string): string[] {
    const commonTools = [
      'javascript',
      'typescript',
      'python',
      'java',
      'c#',
      'csharp',
      'golang',
      'go',
      'rust',
      'php',
      'ruby',
      'swift',
      'kotlin',
      'react',
      'vue',
      'angular',
      'node.js',
      'nodejs',
      'express',
      'django',
      'flask',
      'spring',
      'docker',
      'kubernetes',
      'aws',
      'azure',
      'gcp',
      'google cloud',
      'postgresql',
      'mysql',
      'mongodb',
      'git',
      'ci/cd',
      'devops',
      'machine learning',
      'ai',
      'data science',
      'sql',
      'html',
      'css',
      'rest api',
      'graphql',
      'microservices',
    ];

    const descLower = description.toLowerCase();
    const found = new Set<string>();

    for (const tool of commonTools) {
      if (descLower.includes(tool)) {
        found.add(tool.charAt(0).toUpperCase() + tool.slice(1));
      }
    }

    return Array.from(found);
  }
}
