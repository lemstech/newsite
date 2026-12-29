/**
 * Lems Technologies - Firebase Configuration & Initialization
 * 
 * ZERO-SERVER SETUP:
 * 1. For Instant Testing / Zero-Config:
 *    Leave this config empty or as-is. The system will use its high-fidelity
 *    local data engine with full persistence and pre-seeded Lems Technologies data.
 * 
 * 2. To Connect Live Firebase:
 *    Create a free project at https://console.firebase.google.com/
 *    Enable 'Authentication' (Email/Password) and 'Firestore Database'.
 *    Paste your config keys below. The dashboard will automatically switch to Live Cloud Mode!
 */

const firebaseConfig = {
  apiKey: "AIzaSyCGDW7OeXdv0YX-Ngnb-X33hG3wqBDyRew",
  authDomain: "lems-technologies.firebaseapp.com",
  projectId: "lems-technologies",
  storageBucket: "lems-technologies.firebasestorage.app",
  messagingSenderId: "756697496846",
  appId: "1:756697496846:web:da3cf9fff9671d8d41ab5f",
  measurementId: "G-75RKMBQVPX"
};

// Check whether live Firebase credentials have been provided
const isLiveFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey.length > 5 && 
  firebaseConfig.projectId
);

let firebaseAuth = null;
let firestoreDb = null;
let firebaseStorage = null;

if (isLiveFirebaseConfigured && typeof firebase !== 'undefined') {
  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }
    firebaseAuth = firebase.auth();
    firestoreDb = firebase.firestore();
    if (typeof firebase.storage === 'function') {
      firebaseStorage = firebase.storage();
    }
    console.log("[Lems Technologies] Connected to Live Firebase Cloud Backend");
  } catch (err) {
    console.warn("Firebase initialization note:", err.message);
  }
} else {
  console.log("[Lems Technologies] Running in High-Speed Local/Serverless Mode (No cPanel required)");
}

window.LemsConfig = {
  isLive: isLiveFirebaseConfigured,
  auth: firebaseAuth,
  db: firestoreDb,
  storage: firebaseStorage
};
