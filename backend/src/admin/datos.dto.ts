import type {
  CandidatoAdmin,
  CargoAdmin,
  EleccionAdmin,
  EventoAdmin,
  NoticiaAdmin,
  PartidoAdmin,
  PreguntaAdmin,
  PropuestaAdmin,
  RecursoAdmin,
  TemaAdmin,
} from "@civitas/shared";
import { NivelFuente, TipoActividadPolitica, TipoEleccion } from "@prisma/client";
import { applyDecorators, Type as Clase } from "@nestjs/common";
import { Transform, Type } from "class-transformer";
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator";

const recortar = ({ value }: { value: unknown }) => (typeof value === "string" ? value.trim() : value);
const recortarONulo = (p: { value: unknown }) => recortar(p) || null;

const Texto = (nombre: string) =>
  applyDecorators(
    Transform(recortar),
    IsString({ message: `Falta ${nombre}.` }),
    IsNotEmpty({ message: `Falta ${nombre}.` }),
  );
const TextoOpcional = () => applyDecorators(Transform(recortarONulo), IsOptional(), IsString());
const esUrl = (nombre: string) =>
  IsUrl(
    { protocols: ["http", "https"], require_protocol: true },
    { message: `${nombre} tiene que ser una dirección https://…` },
  );
const Url = (nombre: string) => applyDecorators(Transform(recortar), esUrl(nombre));
const UrlOpcional = (nombre: string) => applyDecorators(Transform(recortarONulo), IsOptional(), esUrl(nombre));
const Valor = () =>
  applyDecorators(
    IsInt({ message: "El valor tiene que ser un número entero entre -2 y 2." }),
    Min(-2, { message: "El valor mínimo es -2." }),
    Max(2, { message: "El valor máximo es 2." }),
  );

export class PartidoDto implements PartidoAdmin {
  @Texto("el nombre") nombre!: string;
  @TextoOpcional() siglas!: string | null;
  @Transform(recortarONulo)
  @IsOptional()
  @Matches(/^#[0-9a-f]{6}$/i, { message: "El color tiene que ser del tipo #1A2B3C." })
  colorHex!: string | null;
  @UrlOpcional("El logo") logoUrl!: string | null;
  @TextoOpcional() descripcion!: string | null;
  @IsArray() @IsString({ each: true }) bloques!: string[];
}

class CandidaturaDto {
  @Texto("la elección") eleccionId!: string;
  @Texto("el cargo") cargoId!: string;
  @IsBoolean() ganador!: boolean;
}

export class CandidatoDto implements CandidatoAdmin {
  @Texto("el nombre") nombre!: string;
  @Texto("el apellido") apellido!: string;
  @Texto("el partido") partidoId!: string;
  @TextoOpcional() biografia!: string | null;
  @UrlOpcional("La foto") fotoUrl!: string | null;
  @TextoOpcional() companeroFormula!: string | null;
  @TextoOpcional() companeroFormulaBiografia!: string | null;
  @IsArray()
  @ArrayUnique((c: CandidaturaDto) => c.eleccionId, { message: "Hay una elección repetida." })
  @ValidateNested({ each: true })
  @Type(() => CandidaturaDto)
  elecciones!: CandidaturaDto[];
}

export class EleccionDto implements EleccionAdmin {
  @Texto("el nombre") nombre!: string;
  @Texto("el país") pais!: string;
  @IsEnum(TipoEleccion, { message: "Falta el tipo de elección." }) tipo!: TipoEleccion;
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: "Falta la fecha." })
  @IsDateString({ strict: true }, { message: "La fecha no es válida." })
  fecha!: string;
  @IsBoolean() activa!: boolean;
}

export class CargoDto implements CargoAdmin {
  @Texto("el nombre") nombre!: string;
  @IsBoolean() activo!: boolean;
}

export class TemaDto implements TemaAdmin {
  @Texto("el nombre") nombre!: string;
  @TextoOpcional() descripcion!: string | null;
}

export class PropuestaDto implements PropuestaAdmin {
  @Texto("el título") titulo!: string;
  @Texto("el partido") partidoId!: string;
  @IsArray()
  @ArrayMinSize(1, { message: "Elegí al menos un tema." })
  @ArrayUnique()
  @IsString({ each: true })
  temaIds!: string[];
  @Texto("la descripción") descripcion!: string;
  @Url("La fuente") fuente!: string;
  @IsBoolean() archivada!: boolean;
}

class OpcionDto {
  @IsOptional() @IsString() id?: string;
  @Texto("el texto de una opción") texto!: string;
  @Valor() valor!: number;
}

class PosicionDto {
  @Texto("el partido de una postura") partidoId!: string;
  @Valor() valor!: number;
}

export class PreguntaDto implements PreguntaAdmin {
  @Texto("la pregunta") texto!: string;
  @Texto("la elección") eleccionId!: string;
  @Texto("el tema") temaId!: string;
  @IsArray()
  @ArrayMinSize(2, { message: "Cargá al menos dos opciones de respuesta." })
  @ArrayUnique((o: OpcionDto) => o.valor, { message: "Hay dos opciones con el mismo valor." })
  @ValidateNested({ each: true })
  @Type(() => OpcionDto)
  opciones!: OpcionDto[];
  @IsArray()
  @ArrayUnique((p: PosicionDto) => p.partidoId, { message: "Hay un partido con dos posturas." })
  @ValidateNested({ each: true })
  @Type(() => PosicionDto)
  posiciones!: PosicionDto[];
}

class ParticipanteDto {
  @Texto("el nombre de un participante") personaNombre!: string;
  @TextoOpcional() rol!: string | null;
  @TextoOpcional() candidatoId!: string | null;
}

export class EventoDto implements EventoAdmin {
  @Texto("el título") titulo!: string;
  @IsEnum(TipoActividadPolitica, { message: "Falta el tipo de evento." }) tipo!: TipoActividadPolitica;
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: "Falta la fecha." })
  @IsDateString({ strict: true }, { message: "La fecha no es válida." })
  fecha!: string;
  @Transform(recortarONulo)
  @IsOptional()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: "La hora tiene que ser del tipo 20:30." })
  hora!: string | null;
  @TextoOpcional() lugar!: string | null;
  @TextoOpcional() descripcion!: string | null;
  @TextoOpcional() eleccionId!: string | null;
  @IsArray()
  @ArrayUnique((p: ParticipanteDto) => p.personaNombre, { message: "Hay un participante repetido." })
  @ValidateNested({ each: true })
  @Type(() => ParticipanteDto)
  participantes!: ParticipanteDto[];
  @IsEnum(NivelFuente, { message: "Falta el nivel de la fuente." }) nivelFuente!: NivelFuente;
  @Texto("la fuente") fuenteDescripcion!: string;
  @UrlOpcional("El enlace de la fuente") fuenteUrl!: string | null;
}

const Dia = (nombre: string) =>
  applyDecorators(
    Matches(/^\d{4}-\d{2}-\d{2}$/, { message: `Falta ${nombre}.` }),
    IsDateString({ strict: true }, { message: `Revisá ${nombre}: no es una fecha válida.` }),
  );
const HttpsOpcional = (nombre: string) =>
  applyDecorators(
    Transform(recortarONulo),
    IsOptional(),
    IsUrl(
      { protocols: ["https"], require_protocol: true },
      { message: `${nombre} tiene que ser una dirección que empiece con https://` },
    ),
  );

export class NoticiaDto implements NoticiaAdmin {
  @Texto("el título") @MaxLength(100, { message: "El título puede tener hasta 100 caracteres." }) titulo!: string;
  @Texto("el resumen") @MaxLength(200, { message: "El resumen puede tener hasta 200 caracteres." }) resumen!: string;
  @Texto("el texto") @MaxLength(10_000, { message: "El texto es demasiado largo." }) texto!: string;
  @HttpsOpcional("La imagen") imagenUrl!: string | null;
  @TextoOpcional() fuente!: string | null;
  @HttpsOpcional("El enlace de la fuente") fuenteUrl!: string | null;
  @Dia("la fecha de publicación") fecha!: string;
  @Transform(recortarONulo) @IsOptional() @Dia("el último día") hasta!: string | null;
  @IsBoolean() publicada!: boolean;
}

export const DTO_POR_RECURSO: Record<RecursoAdmin, Clase<object>> = {
  noticias: NoticiaDto,
  partidos: PartidoDto,
  candidatos: CandidatoDto,
  elecciones: EleccionDto,
  cargos: CargoDto,
  temas: TemaDto,
  propuestas: PropuestaDto,
  preguntas: PreguntaDto,
  eventos: EventoDto,
};
