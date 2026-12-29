import { initializeApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseConfigurado = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

export const firebaseApp = initializeApp(
  firebaseConfigurado ? firebaseConfig : { apiKey: "demo-key", projectId: "demo-project" },
);

export let auth: Auth | null = null;
if (firebaseConfigurado) {
  try {
    auth = getAuth(firebaseApp);
    auth.languageCode = "es";
  } catch {
    auth = null;
  }
}
