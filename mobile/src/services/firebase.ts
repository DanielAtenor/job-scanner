/**
 * Firebase Service
 */

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  Auth,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  Firestore,
  collection,
  setDoc,
  doc,
  getDocs,
  query,
  orderBy,
  CollectionReference,
  DocumentData,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

class FirebaseService {
  private app = initializeApp(firebaseConfig);
  private auth: Auth = getAuth(this.app);
  private db: Firestore = getFirestore(this.app);
  private user: User | null = null;

  async initialize(): Promise<void> {
    try {
      const result = await signInAnonymously(this.auth);
      this.user = result.user;
      console.log('Firebase initialized with anonymous user:', this.user.uid);
    } catch (error) {
      console.error('Firebase initialization error:', error);
      throw error;
    }
  }

  getUser(): User | null {
    return this.user;
  }

  getUserId(): string {
    return this.user?.uid || 'anonymous';
  }

  getDb(): Firestore {
    return this.db;
  }

  async saveSearchConfig(searchId: string, config: any): Promise<void> {
    try {
      const userId = this.getUserId();
      const docRef = doc(this.db, 'users', userId, 'searches', searchId);
      await setDoc(docRef, config, { merge: true });
      console.log('Search config saved:', searchId);
    } catch (error) {
      console.error('Error saving search config:', error);
      throw error;
    }
  }

  async getSavedSearches(): Promise<any[]> {
    try {
      const userId = this.getUserId();
      const searchesRef = collection(
        this.db,
        'users',
        userId,
        'searches'
      ) as CollectionReference<DocumentData>;
      const q = query(searchesRef, orderBy('timestamp', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
    } catch (error) {
      console.error('Error getting saved searches:', error);
      return [];
    }
  }

  async saveSearchResults(
    resultId: string,
    searchParams: any,
    jobs: any[]
  ): Promise<void> {
    try {
      const userId = this.getUserId();
      const docRef = doc(this.db, 'users', userId, 'results', resultId);
      await setDoc(
        docRef,
        {
          searchParams,
          jobs,
          count: jobs.length,
          timestamp: new Date(),
        },
        { merge: true }
      );
      console.log('Search results saved:', resultId);
    } catch (error) {
      console.error('Error saving search results:', error);
      throw error;
    }
  }
}

export const firebaseService = new FirebaseService();
