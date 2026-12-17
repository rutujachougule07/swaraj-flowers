import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { getStorage } from 'firebase-admin/storage';

let firestore;
let adminApp;

function getAdminApp() {
  if (adminApp) return adminApp;
  const existingApp = getApps()[0];
  if (existingApp) {
    adminApp = existingApp;
    return adminApp;
  }

  const credentialsJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!credentialsJson) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON is not configured.');
  }

  let credentials;
  try {
    credentials = JSON.parse(credentialsJson);
  } catch {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON must contain valid JSON.');
  }

  if (!credentials.project_id || !credentials.client_email || !credentials.private_key) {
    throw new Error('Firebase service-account JSON is missing required credentials.');
  }

  adminApp = initializeApp({
    credential: cert({
      ...credentials,
      private_key: credentials.private_key.replace(/\\n/g, '\n')
    })
  });
  return adminApp;
}

export function getAdminFirestore() {
  if (firestore) return firestore;

  firestore = getFirestore(getAdminApp());
  return firestore;
}

export function getAdminAuth() {
  return getAuth(getAdminApp());
}

export function getAdminStorageBucket() {
  const bucketName = process.env.FIREBASE_STORAGE_BUCKET;
  if (!bucketName) {
    throw new Error('FIREBASE_STORAGE_BUCKET is not configured.');
  }
  return getStorage(getAdminApp()).bucket(bucketName);
}
