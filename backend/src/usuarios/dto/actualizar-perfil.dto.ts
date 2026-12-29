import { ActualizarPerfilInput } from "@civitas/shared";
import { Transform } from "class-transformer";
import { IsArray, IsBoolean, IsOptional, IsString } from "class-validator";
import { recortarTexto } from "../../common/recortar-texto";

export class ActualizarPerfilDto implements ActualizarPerfilInput {
  @IsOptional()
  @Transform(recortarTexto)
  @IsString()
  nombre?: string;

  @IsOptional()
  @Transform(recortarTexto)
  @IsString()
  apellido?: string;

  @IsOptional()
  @Transform(recortarTexto)
  @IsString()
  zonaGeografica?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  temasPrioritarios?: string[];

  @IsOptional()
  @IsBoolean()
  notifVotaciones?: boolean;

  @IsOptional()
  @IsBoolean()
  notifPropuestas?: boolean;

  @IsOptional()
  @IsBoolean()
  notifCalendario?: boolean;
}
