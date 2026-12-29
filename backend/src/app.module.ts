import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { ScheduleModule } from "@nestjs/schedule";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { AdminModule } from "./admin/admin.module";
import { AfinidadModule } from "./afinidad/afinidad.module";
import { AuthModule } from "./auth/auth.module";
import { CandidatosModule } from "./candidatos/candidatos.module";
import { ComparadorModule } from "./comparador/comparador.module";
import { EleccionesModule } from "./elecciones/elecciones.module";
import { EstadoModule } from "./estado/estado.module";
import { FavoritosModule } from "./favoritos/favoritos.module";
import { FuentesModule } from "./fuentes/fuentes.module";
import { HealthModule } from "./health/health.module";
import { LegislaturaModule } from "./legislatura/legislatura.module";
import { LeyesModule } from "./leyes/leyes.module";
import { NotificacionesModule } from "./notificaciones/notificaciones.module";
import { PartidosModule } from "./partidos/partidos.module";
import { PersonasModule } from "./personas/personas.module";
import { PortadaModule } from "./portada/portada.module";
import { PrismaModule } from "./prisma/prisma.module";
import { PropuestasModule } from "./propuestas/propuestas.module";
import { TemasModule } from "./temas/temas.module";
import { UsuariosModule } from "./usuarios/usuarios.module";
import { ReclamosModule } from "./reclamos/reclamos.module";
import { VisitasModule } from "./visitas/visitas.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 60 }]),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    UsuariosModule,
    EleccionesModule,
    CandidatosModule,
    TemasModule,
    PropuestasModule,
    AfinidadModule,
    ComparadorModule,
    LegislaturaModule,
    LeyesModule,
    PartidosModule,
    FuentesModule,
    FavoritosModule,
    AdminModule,
    NotificacionesModule,
    EstadoModule,
    PersonasModule,
    PortadaModule,
    ReclamosModule,
    VisitasModule,
    HealthModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
