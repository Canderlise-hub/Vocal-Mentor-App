
// Import the functions you need from the SDKs you need
import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  "projectId": "vocal-mentor-trials",
  "appId": "1:116841079133:web:de852ed490a4ac3fe448b4",
  "storageBucket": "vocal-mentor-trials.firebasestorage.app",
  "apiKey": "AIzaSyD37gsHKtcXGegP8cEmD-tQZxKzrTuyPdo",
  "authDomain": "vocal-mentor-trials.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "116841079133"
};

// Initialize Firebase
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

export const auth = getAuth(app);
export const db = getFirestore(app);
