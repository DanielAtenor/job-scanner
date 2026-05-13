/**
 * Results Screen
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { JobCard } from '../components/JobCard';
import { RootState, AppDispatch } from '../store';
import { setFilters } from '../store/resultsSlice';

interface ResultsScreenProps {
  navigation: any;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({ navigation }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { jobs, filteredJobs, count, isLoading } = useSelector(
    (state: RootState) => state.results
  );

  const [selectedJob, setSelectedJob] = useState<any | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  const handleJobPress = (job: any) => {
    setSelectedJob(job);
    setShowDetails(true);
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Searching for jobs...</Text>
      </View>
    );
  }

  if (jobs.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>No results found</Text>
        <Text style={styles.emptyText}>
          Try adjusting your search criteria
        </Text>
        <TouchableOpacity
          style={styles.newSearchButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.newSearchButtonText}>New Search</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Results</Text>
          <Text style={styles.resultCount}>{count} jobs found</Text>
        </View>
        <TouchableOpacity
          style={styles.newSearchBtn}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.newSearchBtnText}>New Search</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredJobs}
        renderItem={({ item }) => (
          <JobCard
            job={item}
            onPress={() => handleJobPress(item)}
          />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListFooterComponent={<View style={{ height: 32 }} />}
      />

      {showDetails && selectedJob && (
        <JobDetailsModal
          job={selectedJob}
          isVisible={showDetails}
          onClose={() => setShowDetails(false)}
        />
      )}
    </View>
  );
};

interface JobDetailsModalProps {
  job: any;
  isVisible: boolean;
  onClose: () => void;
}

const JobDetailsModal: React.FC<JobDetailsModalProps> = ({
  job,
  isVisible,
  onClose,
}) => {
  if (!isVisible) return null;

  return (
    <View style={styles.modalOverlay}>
      <View style={styles.modal}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>{job.jobTitle}</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.modalContent}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Company:</Text>
            <Text style={styles.detailValue}>{job.company}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Location:</Text>
            <Text style={styles.detailValue}>{job.location}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Platform:</Text>
            <Text style={styles.detailValue}>{job.platform}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Posted:</Text>
            <Text style={styles.detailValue}>
              {new Date(job.date).toLocaleDateString()}
            </Text>
          </View>

          {job.salaryRange && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Salary:</Text>
              <Text style={styles.detailValue}>
                {job.salaryRange.currency} {job.salaryRange.min} - {job.salaryRange.max}
              </Text>
            </View>
          )}

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Contract Type:</Text>
            <Text style={styles.detailValue}>{job.contractType}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Language:</Text>
            <Text style={styles.detailValue}>{job.language}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>English Friendly:</Text>
            <Text
              style={[
                styles.detailValue,
                { color: job.englishFriendly ? '#00aa00' : '#ff3333' },
              ]}
            >
              {job.englishFriendly ? 'Yes' : 'No'}
            </Text>
          </View>

          {job.glassdoorRating && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Glassdoor Rating:</Text>
              <Text style={styles.detailValue}>
                {job.glassdoorRating.score} ⭐ ({job.glassdoorRating.reviewCount} reviews)
              </Text>
            </View>
          )}

          {job.tools.length > 0 && (
            <View style={styles.toolsSection}>
              <Text style={styles.detailLabel}>Tools Required:</Text>
              <View style={styles.toolsList}>
                {job.tools.map((tool: string, index: number) => (
                  <View key={index} style={styles.toolTag}>
                    <Text style={styles.toolTagText}>{tool}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <View style={styles.descriptionSection}>
            <Text style={styles.detailLabel}>Description:</Text>
            <Text style={styles.description}>{job.fullDescription}</Text>
          </View>

          <TouchableOpacity
            style={styles.viewOnSiteButton}
            onPress={() => {
              // In a real app, you would open the URL with Linking.openURL(job.sourceUrl)
              Alert.alert('View Job', `Open: ${job.sourceUrl}`);
            }}
          >
            <Text style={styles.viewOnSiteButtonText}>View on Site</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#007AFF',
    padding: 16,
    paddingTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  resultCount: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  newSearchBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  newSearchBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  listContainer: {
    paddingVertical: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    marginBottom: 24,
    textAlign: 'center',
  },
  newSearchButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  newSearchButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '90%',
    paddingBottom: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    flex: 1,
  },
  closeButton: {
    fontSize: 24,
    color: '#999',
  },
  modalContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  detailRow: {
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#999',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
  },
  toolsSection: {
    marginBottom: 16,
  },
  toolsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  toolTag: {
    backgroundColor: '#e3f2fd',
    borderRadius: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  toolTagText: {
    fontSize: 12,
    color: '#1976d2',
  },
  descriptionSection: {
    marginBottom: 16,
  },
  description: {
    fontSize: 13,
    color: '#555',
    lineHeight: 20,
  },
  viewOnSiteButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  viewOnSiteButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});
