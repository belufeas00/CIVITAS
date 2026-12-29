import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { FuentesModule } from "../fuentes/fuentes.module";
import { AdminController } from "./admin.controller";
import { AdminService } from "./admin.service";
import { DatosController } from "./datos.controller";
import { DatosService } from "./datos.service";
import { EstadisticasService } from "./estadisticas.service";

@Module({
  imports: [AuthModule, FuentesModule],
  controllers: [AdminController, DatosController],
  providers: [AdminService, DatosService, EstadisticasService],
})
export class AdminModule {}
