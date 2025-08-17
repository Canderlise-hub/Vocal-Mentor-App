
// Import the functions you need from the SDKs you need
import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  "projectId": "vocal-mentor-login",
  "appId": "1:748580296748:web:8cf23675e5d0591742d989",
  "storageBucket": "vocal-mentor-login.firebasestorage.app",
  "apiKey": "AIzaSyDAzZ8-zw3TRc-kluP0GksRdpxh3csFZZA",
  "authDomain": "vocal-mentor-login.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "748580296748"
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
