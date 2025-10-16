// src/config/firebaseConfig.js
import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database'; // Import getDatabase specifically

// Your web app's Firebase configuration
// This is your actual configuration from the Firebase console
const firebaseConfig = {
  apiKey: "AIzaSyCOet719QN2GoeGtPoszTgBOINyCwITQF8",
  authDomain: "bus-yatri-c31ab.firebaseapp.com",
  databaseURL: "https://bus-yatri-c31ab-default-rtdb.firebaseio.com",
  projectId: "bus-yatri-c31ab",
  storageBucket: "bus-yatri-c31ab.firebasestorage.app",
  messagingSenderId: "484088239269",
  appId: "1:484088239269:web:22f46833cba7e70327e94c",
  measurementId: "G-67QTD8KVHN" // This is okay to keep even if not used, or you can remove it if you prefer.
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Get a reference to the Realtime Database service
export const db = getDatabase(app);

// We are NOT using getAnalytics(app) in this project,
// so there's no need to import it or initialize it here.
// If you decide to add analytics later, you would uncomment/add:
// import { getAnalytics } from "firebase/analytics";
// export const analytics = getAnalytics(app);