/**
 * Redux Search Slice
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { JobSearchParams, SearchHistory } from '../types';

interface SearchState {
  currentSearch: JobSearchParams | null;
  recentSearches: SearchHistory[];
  isLoading: boolean;
  error: string | null;
}

const initialState: SearchState = {
  currentSearch: null,
  recentSearches: [],
  isLoading: false,
  error: null,
};

export const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setCurrentSearch: (state, action: PayloadAction<JobSearchParams>) => {
      state.currentSearch = action.payload;
      state.error = null;
    },
    addRecentSearch: (state, action: PayloadAction<JobSearchParams>) => {
      const newSearch: SearchHistory = {
        id: Date.now().toString(),
        config: action.payload,
        timestamp: new Date(),
      };

      // Remove duplicates and keep only 10
      state.recentSearches = [
        newSearch,
        ...state.recentSearches.filter(
          (s) =>
            JSON.stringify(s.config) !==
            JSON.stringify(action.payload)
        ),
      ].slice(0, 10);
    },
    clearRecentSearches: (state) => {
      state.recentSearches = [];
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  setCurrentSearch,
  addRecentSearch,
  clearRecentSearches,
  setLoading,
  setError,
} = searchSlice.actions;

export default searchSlice.reducer;
