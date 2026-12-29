import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Post,
  Put,
  UseGuards,
  ValidationPipe,
} from "@nestjs/common";
import type { RecursoAdmin } from "@civitas/shared";
import { AdminGuard } from "./admin.guard";
import { DTO_POR_RECURSO } from "./datos.dto";
import { DatosService } from "./datos.service";

function validarRecurso(recurso: string): RecursoAdmin {
  if (!Object.keys(DTO_POR_RECURSO).includes(recurso)) throw new NotFoundException("Sección inexistente.");
  return recurso as RecursoAdmin;
}

@Controller("admin/datos/:recurso")
@UseGuards(AdminGuard)
export class DatosController {
  constructor(private readonly datos: DatosService) {}

  @Get()
  listar(@Param("recurso") recurso: string) {
    return this.datos.listar(validarRecurso(recurso));
  }

  @Post()
  crear(@Param("recurso") recurso: string, @Body() cuerpo: unknown) {
    return this.guardar(recurso, null, cuerpo);
  }

  @Put(":id")
  modificar(@Param("recurso") recurso: string, @Param("id") id: string, @Body() cuerpo: unknown) {
    return this.guardar(recurso, id, cuerpo);
  }

  @Delete(":id")
  @HttpCode(204)
  eliminar(@Param("recurso") recurso: string, @Param("id") id: string) {
    return this.datos.eliminar(validarRecurso(recurso), id);
  }

  private async guardar(nombre: string, id: string | null, cuerpo: unknown) {
    const recurso = validarRecurso(nombre);
    const pipe = new ValidationPipe({ whitelist: true, transform: true, expectedType: DTO_POR_RECURSO[recurso] });
    const datos = await pipe.transform(cuerpo, { type: "body" });
    return this.datos.guardar(recurso, id, datos);
  }
}
