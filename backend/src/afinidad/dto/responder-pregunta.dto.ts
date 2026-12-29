import { IsString } from "class-validator";

export class ResponderPreguntaDto {
  @IsString()
  preguntaId!: string;

  @IsString()
  opcionId!: string;
}
