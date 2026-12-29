import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { ReclamosController } from "./reclamos.controller";
import { ReclamosService } from "./reclamos.service";

@Module({
  imports: [AuthModule],
  controllers: [ReclamosController],
  providers: [ReclamosService],
})
export class ReclamosModule {}
