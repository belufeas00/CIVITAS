import { CivitasApiClient } from "@civitas/shared";
import { Platform } from "react-native";
import { auth } from "./firebase";

const baseUrl =
  Platform.OS === "web" && typeof window !== "undefined"
    ? `${window.location.protocol}//${window.location.hostname}:3000`
    : (process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000");

export const apiClient = new CivitasApiClient({
  baseUrl,
  getIdToken: async () => {
    const user = auth?.currentUser;
    if (!user) return null;
    return user.getIdToken();
  },
});
