import { initializeApp } from "firebase/app";

import {
  initializeAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  browserPopupRedirectResolver,
  GoogleAuthProvider,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyB_RZWoZcZzXH4FhGlZCP5eBgQcSxx6KbU",
  authDomain: "redine-40fc2.firebaseapp.com",
  projectId: "redine-40fc2",
  storageBucket: "redine-40fc2.firebasestorage.app",
  messagingSenderId: "68788144680",
  appId: "1:68788144680:web:f6b15abfa2be6db565c31d",
  measurementId: "G-9C59ZE7QW",
};

const app = initializeApp(firebaseConfig);

// ==========================================
// Firebase Authentication
// ==========================================
//
// Persistence priority:
//
// 1. IndexedDB
// 2. localStorage
// 3. sessionStorage
//
// This gives Firebase multiple browser-storage
// options instead of depending on only one.
// ==========================================

export const auth = initializeAuth(app, {
  persistence: [
    indexedDBLocalPersistence,
    browserLocalPersistence,
    browserSessionPersistence,
  ],
  popupRedirectResolver:
    browserPopupRedirectResolver,
});

// ==========================================
// Google Authentication Provider
// ==========================================

export const googleProvider =
  new GoogleAuthProvider();

// Ask Google to use account selection when
// multiple Google accounts are available.
googleProvider.setCustomParameters({
  prompt: "select_account",
});

export default app;