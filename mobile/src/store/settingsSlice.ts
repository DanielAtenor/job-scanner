/**
 * Redux Settings Slice
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AppSettings } from '../types';

interface SettingsState {
  app: AppSettings;
  isLoading: boolean;
}

const initialState: SettingsState = {
  app: {
    notificationsEnabled: true,
    darkMode: false,
    defaultPlatforms: ['remoteok', 'github-jobs'],
    defaultLocations: [],
    language: 'en',
  },
  isLoading: false,
};

export const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setSettings: (state, action: PayloadAction<Partial<AppSettings>>) => {
      state.app = { ...state.app, ...action.payload };
    },
    toggleNotifications: (state) => {
      state.app.notificationsEnabled = !state.app.notificationsEnabled;
    },
    toggleDarkMode: (state) => {
      state.app.darkMode = !state.app.darkMode;
    },
    setDefaultPlatforms: (state, action: PayloadAction<string[]>) => {
      state.app.defaultPlatforms = action.payload;
    },
    setDefaultLocations: (state, action: PayloadAction<string[]>) => {
      state.app.defaultLocations = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
  },
});

export const {
  setSettings,
  toggleNotifications,
  toggleDarkMode,
  setDefaultPlatforms,
  setDefaultLocations,
  setLoading,
} = settingsSlice.actions;

export default settingsSlice.reducer;
