import { Module } from "@nestjs/common";
import { LegislaturaController } from "./legislatura.controller";
import { LegislaturaImportScheduler } from "./legislatura-import.scheduler";
import { LegislaturaService } from "./legislatura.service";

@Module({
  controllers: [LegislaturaController],
  providers: [LegislaturaService, LegislaturaImportScheduler],
})
export class LegislaturaModule {}
