/**
 * Redux Store Configuration
 */

import { configureStore } from '@reduxjs/toolkit';
import searchReducer from './searchSlice';
import resultsReducer from './resultsSlice';
import settingsReducer from './settingsSlice';

export const store = configureStore({
  reducer: {
    search: searchReducer,
    results: resultsReducer,
    settings: settingsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
