import { TIPOS_RECLAMO, type ReclamoInput, type TipoReclamo } from "@civitas/shared";
import { Transform } from "class-transformer";
import { IsIn, IsString, Length } from "class-validator";

const sinEspacios = () => Transform(({ value }) => (typeof value === "string" ? value.trim() : value));

export class CrearReclamoDto implements ReclamoInput {
  @IsIn(Object.keys(TIPOS_RECLAMO))
  tipo!: TipoReclamo;

  @sinEspacios()
  @IsString()
  @Length(3, 120, { message: "El asunto tiene que tener entre 3 y 120 caracteres." })
  asunto!: string;

  @sinEspacios()
  @IsString()
  @Length(10, 2000, { message: "El mensaje tiene que tener entre 10 y 2000 caracteres." })
  mensaje!: string;
}

export class ResponderReclamoDto {
  @sinEspacios()
  @IsString()
  @Length(2, 2000, { message: "La respuesta tiene que tener entre 2 y 2000 caracteres." })
  respuesta!: string;
}
