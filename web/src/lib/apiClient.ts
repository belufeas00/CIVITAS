import { CivitasApiClient } from "@civitas/shared";
import { auth } from "./firebase";

export const apiClient = new CivitasApiClient({
  baseUrl: import.meta.env.VITE_API_URL ?? "http://localhost:3000",
  getIdToken: async () => {
    const user = auth?.currentUser;
    if (!user) return null;
    return user.getIdToken();
  },
});
