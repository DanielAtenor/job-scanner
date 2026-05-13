/**
 * Job Card Component
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { JobListing } from '../types';

interface JobCardProps {
  job: JobListing;
  onPress?: () => void;
}

export const JobCard: React.FC<JobCardProps> = ({ job, onPress }) => {
  const formatSalary = () => {
    if (!job.salaryRange) return 'N/A';
    const { min, max, currency } = job.salaryRange;
    return `${currency} ${(min / 1000).toFixed(0)}k - ${(max / 1000).toFixed(0)}k`;
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.jobTitle} numberOfLines={2}>
            {job.jobTitle}
          </Text>
          <Text style={styles.company}>{job.company}</Text>
        </View>
        <View style={styles.ratingBadge}>
          {job.glassdoorRating && (
            <Text style={styles.rating}>{job.glassdoorRating.score}</Text>
          )}
        </View>
      </View>

      <View style={styles.details}>
        <Text style={styles.location}> 📍 {job.location}</Text>
        <Text style={styles.platform}> {job.platform}</Text>
        <Text style={styles.date}>
          {' '}
          {new Date(job.date).toLocaleDateString()}
        </Text>
      </View>

      {job.salaryRange && (
        <Text style={styles.salary}>${formatSalary()}</Text>
      )}

      {job.tools.length > 0 && (
        <View style={styles.toolsContainer}>
          {job.tools.slice(0, 3).map((tool, index) => (
            <View key={index} style={styles.toolBadge}>
              <Text style={styles.toolText}>{tool}</Text>
            </View>
          ))}
          {job.tools.length > 3 && (
            <Text style={styles.moreTools}>+{job.tools.length - 3}</Text>
          )}
        </View>
      )}

      <View style={styles.footer}>
        <Text
          style={[
            styles.contractType,
            {
              color:
                job.contractType === 'permanent'
                  ? '#00aa00'
                  : job.contractType === 'temporary'
                  ? '#ff6600'
                  : '#0066cc',
            },
          ]}
        >
          {job.contractType}
        </Text>
        <Text
          style={[
            styles.englishFriendly,
            { color: job.englishFriendly ? '#00aa00' : '#ff3333' },
          ]}
        >
          {job.englishFriendly ? '✓ English' : '✗ Other languages'}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    marginHorizontal: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleContainer: {
    flex: 1,
    marginRight: 8,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  company: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  ratingBadge: {
    backgroundColor: '#fff3cd',
    borderRadius: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
    minWidth: 40,
    alignItems: 'center',
  },
  rating: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ff9800',
  },
  details: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  location: {
    fontSize: 12,
    color: '#555',
    marginRight: 12,
  },
  platform: {
    fontSize: 12,
    color: '#555',
    marginRight: 12,
  },
  date: {
    fontSize: 12,
    color: '#999',
  },
  salary: {
    fontSize: 14,
    fontWeight: '700',
    color: '#00aa00',
    marginBottom: 10,
  },
  toolsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  toolBadge: {
    backgroundColor: '#e3f2fd',
    borderRadius: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
    marginRight: 6,
    marginBottom: 6,
  },
  toolText: {
    fontSize: 11,
    color: '#1976d2',
    fontWeight: '500',
  },
  moreTools: {
    fontSize: 11,
    color: '#666',
    alignSelf: 'center',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  contractType: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  englishFriendly: {
    fontSize: 12,
    fontWeight: '600',
  },
});
