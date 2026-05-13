/**
 * Firebase Configuration
 */

import admin from 'firebase-admin';
import * as functions from 'firebase-functions';

let firebaseApp: admin.app.App;

export function initializeFirebase(): admin.app.App {
  if (!firebaseApp) {
    if (process.env.FUNCTIONS_EMULATOR === 'true') {
      // Use emulator if available
      process.env.FIREBASE_DATABASE_EMULATOR_HOST = 'localhost:9000';
    }

    firebaseApp = admin.initializeApp();
  }
  return firebaseApp;
}

export function getFirestore(): admin.firestore.Firestore {
  return admin.firestore();
}

export function getRealtimeDb(): admin.database.Database {
  return admin.database();
}

export function getAuth(): admin.auth.Auth {
  return admin.auth();
}
