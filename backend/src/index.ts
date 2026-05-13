/**
 * Firebase Cloud Functions Entry Point
 */

import * as functions from 'firebase-functions';
import { initializeFirebase, getFirestore, getRealtimeDb } from './config/firebase';
import { SearchOrchestrator } from './functions/search';
import { SearchRequest } from './types';

// Initialize Firebase
initializeFirebase();

// Search endpoint
export const search = functions.https.onCall(
  async (data: SearchRequest, context) => {
    try {
      console.log('Search request received:', data);

      // Validate authentication (optional - you can make this optional for personal use)
      // if (!context.auth) {
      //   throw new functions.https.HttpsError(
      //     'unauthenticated',
      //     'User must be authenticated'
      //   );
      // }

      const orchestrator = new SearchOrchestrator();
      const results = await orchestrator.search(data);

      console.log(`Returning ${results.length} results`);

      return {
        success: true,
        count: results.length,
        results,
      };
    } catch (error: any) {
      console.error('Search error:', error);
      throw new functions.https.HttpsError(
        'internal',
        error.message || 'Search failed'
      );
    }
  }
);

// Health check endpoint
export const health = functions.https.onCall(async (data, context) => {
  try {
    const db = getFirestore();
    const testRef = db.collection('_health').doc('check');
    await testRef.set({ timestamp: new Date() });

    return {
      status: 'healthy',
      timestamp: new Date(),
    };
  } catch (error: any) {
    throw new functions.https.HttpsError(
      'internal',
      `Health check failed: ${error.message}`
    );
  }
});

// Save search configuration
export const saveSearchConfig = functions.https.onCall(
  async (data: any, context) => {
    try {
      // if (!context.auth) {
      //   throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
      // }

      const db = getFirestore();
      const userId = context.auth?.uid || 'anonymous';

      const searchId = data.searchId || db.collection('searches').doc().id;
      await db
        .collection('users')
        .doc(userId)
        .collection('searches')
        .doc(searchId)
        .set(data.config, { merge: true });

      return {
        success: true,
        searchId,
      };
    } catch (error: any) {
      throw new functions.https.HttpsError(
        'internal',
        error.message || 'Failed to save search config'
      );
    }
  }
);

// Get saved search configurations
export const getSavedSearches = functions.https.onCall(
  async (data, context) => {
    try {
      // if (!context.auth) {
      //   throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
      // }

      const db = getFirestore();
      const userId = context.auth?.uid || 'anonymous';

      const snapshot = await db
        .collection('users')
        .doc(userId)
        .collection('searches')
        .get();

      const searches = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      return {
        success: true,
        searches,
      };
    } catch (error: any) {
      throw new functions.https.HttpsError(
        'internal',
        error.message || 'Failed to retrieve searches'
      );
    }
  }
);

// Save job results
export const saveSearchResults = functions.https.onCall(
  async (data: any, context) => {
    try {
      // if (!context.auth) {
      //   throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
      // }

      const db = getFirestore();
      const userId = context.auth?.uid || 'anonymous';

      const resultId = data.resultId || db.collection('results').doc().id;
      await db
        .collection('users')
        .doc(userId)
        .collection('results')
        .doc(resultId)
        .set(
          {
            searchParams: data.searchParams,
            jobs: data.jobs,
            count: data.jobs.length,
            timestamp: new Date(),
          },
          { merge: true }
        );

      return {
        success: true,
        resultId,
      };
    } catch (error: any) {
      throw new functions.https.HttpsError(
        'internal',
        error.message || 'Failed to save results'
      );
    }
  }
);
