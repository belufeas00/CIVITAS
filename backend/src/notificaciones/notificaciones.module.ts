import { Module } from "@nestjs/common";
import { NotificacionesController } from "./notificaciones.controller";
import { NotificacionesScheduler } from "./notificaciones.scheduler";
import { NotificacionesService } from "./notificaciones.service";

@Module({
  controllers: [NotificacionesController],
  providers: [NotificacionesService, NotificacionesScheduler],
})
export class NotificacionesModule {}
