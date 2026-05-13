/**
 * Search Screen
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import DateTimePicker from '@react-native-community/datetimepicker';
import { MultiSelect } from '../components/MultiSelect';
import { RootState, AppDispatch } from '../store';
import {
  setCurrentSearch,
  addRecentSearch,
  setLoading,
  setError,
} from '../store/searchSlice';
import { setResults } from '../store/resultsSlice';
import { cloudFunctionService } from '../services/api';
import { storageService } from '../services/storage';
import { JobSearchParams } from '../types';

interface SearchScreenProps {
  navigation: any;
}

const AVAILABLE_PLATFORMS = [
  'indeed',
  'remoteok',
  'github-jobs',
  'portals',
];

const AVAILABLE_TOOLS = [
  'JavaScript',
  'TypeScript',
  'Python',
  'Java',
  'C#',
  'Go',
  'Rust',
  'PHP',
  'Ruby',
  'React',
  'Vue',
  'Angular',
  'Node.js',
  'Django',
  'Docker',
  'Kubernetes',
  'AWS',
  'Azure',
  'PostgreSQL',
  'MongoDB',
];

export const SearchScreen: React.FC<SearchScreenProps> = ({ navigation }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, recentSearches } = useSelector(
    (state: RootState) => state.search
  );

  const [company, setCompany] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [description, setDescription] = useState('');
  const [locations, setLocations] = useState<string[]>([]);
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [selectedPlatforms, setSelectedPlatforms] =
    useState<string[]>(AVAILABLE_PLATFORMS);
  const [minDate, setMinDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [locationInput, setLocationInput] = useState('');

  useEffect(() => {
    // Load default settings
    storageService.getSettings().then((settings) => {
      if (settings.defaultLocations?.length > 0) {
        setLocations(settings.defaultLocations);
      }
      if (settings.defaultPlatforms?.length > 0) {
        setSelectedPlatforms(settings.defaultPlatforms);
      }
    });
  }, []);

  const handleDateChange = (event: any, selectedDate: Date | undefined) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setMinDate(selectedDate);
    }
  };

  const handleAddLocation = () => {
    if (locationInput.trim()) {
      setLocations([...locations, locationInput.trim()]);
      setLocationInput('');
    }
  };

  const handleRemoveLocation = (index: number) => {
    setLocations(locations.filter((_, i) => i !== index));
  };

  const handleSearch = async () => {
    if (!jobTitle.trim()) {
      Alert.alert('Error', 'Job title is required');
      return;
    }

    if (locations.length === 0 && !locationInput.trim()) {
      Alert.alert('Error', 'At least one location is required');
      return;
    }

    const searchParams: JobSearchParams = {
      jobTitle: jobTitle.trim(),
      company: company.trim() || undefined,
      description: description.trim() || undefined,
      locations: locations.length > 0 ? locations : [locationInput.trim()],
      tools: selectedTools.length > 0 ? selectedTools : undefined,
      platforms: selectedPlatforms,
      minDate,
    };

    dispatch(setLoading(true));
    dispatch(setCurrentSearch(searchParams));

    try {
      const response = await cloudFunctionService.search(searchParams);

      if (response.success) {
        dispatch(setResults({
          jobs: response.results,
          count: response.count,
          searchParams,
        }));
        dispatch(addRecentSearch(searchParams));
        storageService.saveSearch(searchParams);

        navigation.navigate('Results');
      } else {
        dispatch(setError('Search failed'));
        Alert.alert('Error', 'Search failed. Please try again.');
      }
    } catch (error: any) {
      console.error('Search error:', error);
      dispatch(
        setError(
          error.message || 'An error occurred during search'
        )
      );
      Alert.alert(
        'Error',
        error.message || 'An error occurred during search'
      );
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleUseRecentSearch = (index: number) => {
    const config = recentSearches[index].config;
    setJobTitle(config.jobTitle);
    setCompany(config.company || '');
    setDescription(config.description || '');
    setLocations(config.locations);
    setSelectedTools(config.tools || []);
    setSelectedPlatforms(config.platforms);
    setMinDate(config.minDate || null);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Job Search</Text>
        <Text style={styles.subtitle}>Find your next opportunity</Text>
      </View>

      <View style={styles.form}>
        {/* Job Title */}
        <View style={styles.section}>
          <Text style={styles.label}>Job Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Senior React Developer"
            value={jobTitle}
            onChangeText={setJobTitle}
            editable={!isLoading}
          />
        </View>

        {/* Company */}
        <View style={styles.section}>
          <Text style={styles.label}>Company</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Google, Microsoft"
            value={company}
            onChangeText={setCompany}
            editable={!isLoading}
          />
        </View>

        {/* Description Keywords */}
        <View style={styles.section}>
          <Text style={styles.label}>Description Keywords</Text>
          <TextInput
            style={[styles.input, styles.multilineInput]}
            placeholder="e.g., remote, startup, healthcare"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            editable={!isLoading}
          />
        </View>

        {/* Locations */}
        <View style={styles.section}>
          <Text style={styles.label}>Locations</Text>
          <View style={styles.locationInput}>
            <TextInput
              style={styles.textInput}
              placeholder="e.g., Amsterdam, Netherlands"
              value={locationInput}
              onChangeText={setLocationInput}
              editable={!isLoading}
            />
            <TouchableOpacity
              style={styles.addButton}
              onPress={handleAddLocation}
              disabled={isLoading}
            >
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
          </View>

          {locations.length > 0 && (
            <View style={styles.selectedItems}>
              {locations.map((loc, index) => (
                <View key={index} style={styles.selectedItem}>
                  <Text style={styles.selectedItemText}>{loc}</Text>
                  <TouchableOpacity
                    onPress={() => handleRemoveLocation(index)}
                  >
                    <Text style={styles.removeButton}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Tools */}
        <MultiSelect
          label="Tools & Technologies"
          options={AVAILABLE_TOOLS}
          selectedValues={selectedTools}
          onSelectionChange={setSelectedTools}
        />

        {/* Platforms */}
        <MultiSelect
          label="Job Platforms *"
          options={AVAILABLE_PLATFORMS}
          selectedValues={selectedPlatforms}
          onSelectionChange={setSelectedPlatforms}
        />

        {/* Min Date */}
        <View style={styles.section}>
          <Text style={styles.label}>Minimum Date</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
            disabled={isLoading}
          >
            <Text style={styles.dateButtonText}>
              {minDate ? minDate.toLocaleDateString() : 'Select date (optional)'}
            </Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={minDate || new Date()}
              mode="date"
              display="default"
              onChange={handleDateChange}
            />
          )}
        </View>

        {/* Search Button */}
        <TouchableOpacity
          style={[styles.searchButton, isLoading && styles.searchButtonDisabled]}
          onPress={handleSearch}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.searchButtonText}>Search Jobs</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Recent Searches */}
      {recentSearches.length > 0 && (
        <View style={styles.recentSection}>
          <Text style={styles.recentTitle}>Recent Searches</Text>
          {recentSearches.slice(0, 5).map((search, index) => (
            <TouchableOpacity
              key={index}
              style={styles.recentItem}
              onPress={() => handleUseRecentSearch(index)}
            >
              <Text style={styles.recentItemTitle}>{search.config.jobTitle}</Text>
              <Text style={styles.recentItemMeta}>
                {search.config.locations.join(', ')} • {search.config.platforms.length} platforms
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#007AFF',
    padding: 24,
    paddingTop: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  form: {
    padding: 16,
  },
  section: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: '#fff',
    color: '#000',
  },
  multilineInput: {
    height: 80,
    textAlignVertical: 'top',
    paddingTop: 10,
  },
  locationInput: {
    flexDirection: 'row',
    gap: 8,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: '#fff',
  },
  addButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  selectedItems: {
    marginTop: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  selectedItem: {
    backgroundColor: '#e3f2fd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  selectedItemText: {
    color: '#1976d2',
    fontSize: 13,
  },
  removeButton: {
    color: '#1976d2',
    fontWeight: 'bold',
    fontSize: 16,
  },
  dateButton: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
  },
  dateButtonText: {
    fontSize: 14,
    color: '#666',
  },
  searchButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  searchButtonDisabled: {
    opacity: 0.6,
  },
  searchButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  recentSection: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  recentTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
    color: '#333',
  },
  recentItem: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  recentItemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 4,
  },
  recentItemMeta: {
    fontSize: 12,
    color: '#999',
  },
});
