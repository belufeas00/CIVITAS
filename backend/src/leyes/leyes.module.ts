import { Module } from "@nestjs/common";
import { LeyesController } from "./leyes.controller";
import { LeyesImportScheduler } from "./leyes-import.scheduler";
import { LeyesService } from "./leyes.service";

@Module({
  controllers: [LeyesController],
  providers: [LeyesService, LeyesImportScheduler],
})
export class LeyesModule {}
