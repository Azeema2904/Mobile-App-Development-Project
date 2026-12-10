import { Platform } from "react-native";
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, initializeAuth } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
// @ts-ignore (this export exists at runtime on phones)
import { getReactNativePersistence } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDE9BEdEZqzreewCfjDfBJVvCSvkJNMH8s",
  authDomain: "memorycapsule-63caa.firebaseapp.com",
  projectId: "memorycapsule-63caa",
  storageBucket: "memorycapsule-63caa.firebasestorage.app",
  messagingSenderId: "928999831124",
  appId: "1:928999831124:web:a112376d43901ef38c9fc1",
  measurementId: "G-ENWZXT9D7B"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

let authInstance;

if (Platform.OS === "web") {
  authInstance = getAuth(app);
} else {
  try {
    // Keeps the user logged in on the phone
    authInstance = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    // Already initialized (happens when the app reloads)
    authInstance = getAuth(app);
  }
}

export const auth = authInstance;