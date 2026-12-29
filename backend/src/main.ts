import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import helmet from "helmet";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.set("trust proxy", Number(process.env.PROXIES_DELANTE) || 0);

  app.use(helmet());
  const corsOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:5173").split(",").map((origen) => origen.trim());
  app.enableCors({ origin: corsOrigins });
  app.setGlobalPrefix("api/v1");
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`CIVITAS API escuchando en http://localhost:${port}/api/v1`);
}
bootstrap();
