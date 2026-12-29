import { ComparadorRequest } from "@civitas/shared";
import { ArrayMinSize, ArrayUnique, IsArray, IsOptional, IsString } from "class-validator";

export class ComparadorRequestDto implements ComparadorRequest {
  @IsString()
  eleccionId!: string;

  @IsArray()
  @ArrayMinSize(2)
  @ArrayUnique()
  @IsString({ each: true })
  candidatoIds!: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  temaIds?: string[];
}
