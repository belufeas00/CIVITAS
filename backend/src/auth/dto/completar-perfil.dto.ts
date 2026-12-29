import { CompletarPerfilInput } from "@civitas/shared";
import { Transform } from "class-transformer";
import { IsInt, IsOptional, IsString } from "class-validator";
import { recortarTexto } from "../../common/recortar-texto";

export class CompletarPerfilDto implements CompletarPerfilInput {
  @Transform(recortarTexto)
  @IsString({ message: "Falta tu nombre." })
  nombre!: string;

  @IsOptional()
  @Transform(recortarTexto)
  @IsString()
  apellido?: string;

  @Transform(recortarTexto)
  @IsString({ message: "Falta tu país." })
  pais!: string;

  @IsInt({ message: "Falta el año de nacimiento." })
  anioNacimiento!: number;

  @Transform(recortarTexto)
  @IsString({ message: "Elegí tu provincia." })
  zonaGeografica!: string;
}
