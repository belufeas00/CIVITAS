import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { App, cert, getApps, initializeApp } from "firebase-admin/app";
import { Auth, getAuth } from "firebase-admin/auth";

@Injectable()
export class FirebaseAdminService {
  private app?: App;

  constructor(private readonly config: ConfigService) {}

  auth(): Auth {
    return getAuth(this.getApp());
  }

  private getApp(): App {
    if (this.app) return this.app;

    const existentes = getApps();
    if (existentes.length > 0) {
      this.app = existentes[0];
      return this.app;
    }

    const projectId = this.config.get<string>("FIREBASE_PROJECT_ID");
    const clientEmail = this.config.get<string>("FIREBASE_CLIENT_EMAIL");
    const privateKey = this.config.get<string>("FIREBASE_PRIVATE_KEY")?.replace(/\\n/g, "\n");

    if (!projectId || !clientEmail || !privateKey) {
      throw new Error(
        "Faltan credenciales de Firebase (FIREBASE_PROJECT_ID / FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY) en las variables de entorno.",
      );
    }

    this.app = initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
    return this.app;
  }
}
