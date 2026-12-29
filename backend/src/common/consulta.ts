import { BadRequestException } from "@nestjs/common";

export function validarEnum<T extends string>(
  valor: string | undefined,
  valores: Record<string, T>,
  nombre: string,
): T | undefined {
  if (!valor) return undefined;
  if (!Object.values(valores).includes(valor as T)) {
    throw new BadRequestException(`${nombre} debe ser uno de: ${Object.values(valores).join(", ")}.`);
  }
  return valor as T;
}

export function validarAnio(valor: string | undefined): number | undefined {
  if (!valor) return undefined;
  if (!/^\d{4}$/.test(valor)) throw new BadRequestException("anio debe tener cuatro cifras, por ejemplo 2023.");
  return Number(valor);
}

export function validarPagina(pagina?: string, porPagina?: string): [pagina: number, porPagina: number] {
  const entero = (valor: string | undefined, porDefecto: number) =>
    Math.max(1, Math.trunc(Number(valor)) || porDefecto);
  return [Math.min(100_000, entero(pagina, 1)), Math.min(50, entero(porPagina, 20))];
}
