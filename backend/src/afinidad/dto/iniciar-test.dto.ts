import { IniciarTestInput } from "@civitas/shared";
import { IsString } from "class-validator";

export class IniciarTestDto implements IniciarTestInput {
  @IsString()
  eleccionId!: string;
}
