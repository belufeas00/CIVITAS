import { PLATAFORMAS_VISITA, RANGOS_EDAD, SECCIONES_VISITA } from "@civitas/shared";
import type { PlataformaVisita, RangoEdad, SeccionVisita, VisitaInput } from "@civitas/shared";
import { IsIn, IsOptional } from "class-validator";

export class RegistrarVisitaDto implements VisitaInput {
  @IsIn(Object.keys(SECCIONES_VISITA))
  seccion!: SeccionVisita;

  @IsIn(PLATAFORMAS_VISITA)
  plataforma!: PlataformaVisita;

  @IsOptional()
  @IsIn(RANGOS_EDAD)
  rangoEdad?: RangoEdad;
}
