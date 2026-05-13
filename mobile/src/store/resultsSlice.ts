/**
 * Redux Results Slice
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { JobListing, JobSearchParams } from '../types';

interface ResultsState {
  jobs: JobListing[];
  searchParams: JobSearchParams | null;
  isLoading: boolean;
  error: string | null;
  count: number;
  filteredJobs: JobListing[];
  filters: {
    company?: string;
    minSalary?: number;
    maxSalary?: number;
    contractTypes?: string[];
    platforms?: string[];
    englishFriendlyOnly?: boolean;
  };
}

const initialState: ResultsState = {
  jobs: [],
  searchParams: null,
  isLoading: false,
  error: null,
  count: 0,
  filteredJobs: [],
  filters: {},
};

export const resultsSlice = createSlice({
  name: 'results',
  initialState,
  reducers: {
    setResults: (
      state,
      action: PayloadAction<{
        jobs: JobListing[];
        count: number;
        searchParams: JobSearchParams;
      }>
    ) => {
      state.jobs = action.payload.jobs;
      state.count = action.payload.count;
      state.searchParams = action.payload.searchParams;
      state.filteredJobs = action.payload.jobs;
      state.error = null;
    },
    setFilters: (
      state,
      action: PayloadAction<typeof initialState.filters>
    ) => {
      state.filters = action.payload;
      state.filteredJobs = applyFilters(state.jobs, action.payload);
    },
    clearResults: (state) => {
      state.jobs = [];
      state.filteredJobs = [];
      state.count = 0;
      state.searchParams = null;
      state.error = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

function applyFilters(
  jobs: JobListing[],
  filters: typeof initialState.filters
): JobListing[] {
  return jobs.filter((job) => {
    if (
      filters.company &&
      !job.company.toLowerCase().includes(filters.company.toLowerCase())
    ) {
      return false;
    }

    if (
      filters.minSalary &&
      job.salaryRange &&
      job.salaryRange.min < filters.minSalary
    ) {
      return false;
    }

    if (
      filters.maxSalary &&
      job.salaryRange &&
      job.salaryRange.max > filters.maxSalary
    ) {
      return false;
    }

    if (
      filters.contractTypes &&
      !filters.contractTypes.includes(job.contractType)
    ) {
      return false;
    }

    if (filters.platforms && !filters.platforms.includes(job.platform)) {
      return false;
    }

    if (filters.englishFriendlyOnly && !job.englishFriendly) {
      return false;
    }

    return true;
  });
}

export const { setResults, setFilters, clearResults, setLoading, setError } =
  resultsSlice.actions;

export default resultsSlice.reducer;
