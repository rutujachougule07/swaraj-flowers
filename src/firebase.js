import { initializeApp, getApps } from 'firebase/app';
import { initializeFirestore, getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getStorage } from 'firebase/storage';
import { getAnalytics, isSupported } from 'firebase/analytics';

export const firebaseConfig = {
  apiKey: 'AIzaSyBfSJtNJwX8VWZQdzq0Uk5tfpnyyXDTC9g',
  authDomain: 'flowers-dba67.firebaseapp.com',
  projectId: 'flowers-dba67',
  storageBucket: 'flowers-dba67.firebasestorage.app',
  messagingSenderId: '981910633257',
  appId: '1:981910633257:web:4597b870acb9482ab25538',
  measurementId: 'G-C2PWJHTCHL'
};

const alreadyInitialized = getApps().length > 0;
export const app = alreadyInitialized ? getApps()[0] : initializeApp(firebaseConfig);

let firestoreInstance;
try {
  firestoreInstance = alreadyInitialized
    ? getFirestore(app)
    : initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
} catch {
  firestoreInstance = getFirestore(app);
}

export const db = firestoreInstance;
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export let analytics = null;
if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) analytics = getAnalytics(app);
    })
    .catch(() => {});
}
export const storage = getStorage(app);
