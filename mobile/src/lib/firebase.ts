import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp } from "firebase/app";
import { browserLocalPersistence, initializeAuth, type Auth } from "firebase/auth";
import { Platform } from "react-native";
import { getReactNativePersistence } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

export const firebaseConfigurado = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

export const firebaseApp = initializeApp(
  firebaseConfigurado ? firebaseConfig : { apiKey: "demo-key", projectId: "demo-project" },
);

export let auth: Auth | null = null;
if (firebaseConfigurado) {
  try {
    auth = initializeAuth(firebaseApp, {
      persistence: Platform.OS === "web" ? browserLocalPersistence : getReactNativePersistence(AsyncStorage),
    });
    auth.languageCode = "es";
  } catch {
    auth = null;
  }
}
