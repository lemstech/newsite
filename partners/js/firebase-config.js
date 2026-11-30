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
  apiKey: "", // e.g. "AIzaSy..."
  authDomain: "", // e.g. "lems-technologies-partners.firebaseapp.com"
  projectId: "", // e.g. "lems-technologies-partners"
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

// Check whether live Firebase credentials have been provided
const isLiveFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey.length > 5 && 
  firebaseConfig.projectId
);

let firebaseAuth = null;
let firestoreDb = null;

if (isLiveFirebaseConfigured && typeof firebase !== 'undefined') {
  try {
    firebase.initializeApp(firebaseConfig);
    firebaseAuth = firebase.auth();
    firestoreDb = firebase.firestore();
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
  db: firestoreDb
};
