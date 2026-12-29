export const VALOR_MIN = -2;
export const VALOR_MAX = 2;
const RANGO_MAXIMO = VALOR_MAX - VALOR_MIN;

export interface RespuestaParaCalculo {
  preguntaId: string;
  valor: number;
  temaId: string;
  temaNombre: string;
}

export function calcularAfinidadPorTema(
  respuestas: RespuestaParaCalculo[],
  posicionesDelPartido: Map<string, number>,
): Map<string, { temaNombre: string; porcentaje: number }> {
  const acumuladoPorTema = new Map<string, { temaNombre: string; suma: number; cantidad: number }>();

  for (const respuesta of respuestas) {
    const posicion = posicionesDelPartido.get(respuesta.preguntaId);
    if (posicion === undefined) continue;

    const distanciaNormalizada = (respuesta.valor - posicion) / RANGO_MAXIMO;
    const acumulado = acumuladoPorTema.get(respuesta.temaId) ?? {
      temaNombre: respuesta.temaNombre,
      suma: 0,
      cantidad: 0,
    };
    acumulado.suma += distanciaNormalizada ** 2;
    acumulado.cantidad += 1;
    acumuladoPorTema.set(respuesta.temaId, acumulado);
  }

  const resultado = new Map<string, { temaNombre: string; porcentaje: number }>();
  for (const [temaId, v] of acumuladoPorTema) {
    resultado.set(temaId, { temaNombre: v.temaNombre, porcentaje: (1 - Math.sqrt(v.suma / v.cantidad)) * 100 });
  }
  return resultado;
}
