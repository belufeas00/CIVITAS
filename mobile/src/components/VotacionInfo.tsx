import { fechaSinHora, armarVistaPorVoto, AVISO_VOTACION_SIN_CONFIRMAR, type VotacionDetalle } from "@civitas/shared";
import { Text, View } from "react-native";
import { espaciado } from "../theme";
import { Enlace, estilos as ficha, Subtitulo } from "./Ficha";
import { Hemiciclo } from "./Hemiciclo";
import { Tarjeta } from "./Tarjeta";
import { TarjetasVotos } from "./TarjetasVotos";
import { COLOR_VOTO } from "./Votos";
import { VotosPorBloque } from "./VotosPorBloque";

export function VotacionInfo({
  votacion: v,
  onLegislador,
}: {
  votacion: VotacionDetalle;
  onLegislador: (legisladorId: string) => void;
}) {
  const vista = armarVistaPorVoto(v.votos, COLOR_VOTO);
  return (
    <View>
      <Text style={[ficha.titulo, { fontSize: 19, lineHeight: 26 }]}>{v.titulo}</Text>
      <Text style={[ficha.secundario, { marginVertical: espaciado.md }]}>
        {v.camara === "SENADO" ? "Senado" : "Cámara de Diputados"} · {fechaSinHora(v.fecha)}
        {v.hora ? ` · ${v.hora}` : ""} · Resultado: {v.resultado.toLowerCase()}
        {v.tipoMayoria ? ` · Mayoría requerida: ${v.tipoMayoria.toLowerCase()}` : ""}
      </Text>
      <TarjetasVotos
        conteo={{
          AFIRMATIVO: v.votosAfirmativos,
          NEGATIVO: v.votosNegativos,
          ABSTENCION: v.abstenciones,
          AUSENTE: v.ausentes,
        }}
      />
      {v.leyesVinculadas.length > 0 && <Subtitulo>De qué trata</Subtitulo>}
      {v.leyesVinculadas.map((l) => {
        const url = l.textoActualizadoUrl ?? l.textoOriginalUrl;
        return (
          <Tarjeta key={l.id}>
            <Text style={ficha.fuerte}>{l.titulo}</Text>
            {l.resumen && <Text style={ficha.texto}>{l.resumen}</Text>}
            <Text style={ficha.secundario}>Ley {l.numeroNorma}</Text>
            {!l.votacionConfirmada && <Text style={ficha.aviso}>{AVISO_VOTACION_SIN_CONFIRMAR}</Text>}
            {l.textoResumido && <Text style={[ficha.texto, { marginTop: espaciado.sm }]}>{l.textoResumido}</Text>}
            {url && <Enlace texto="Ver texto completo ↗" url={url} />}
          </Tarjeta>
        );
      })}
      {v.votos.length > 0 && (
        <>
          <Subtitulo>Cómo votó cada uno</Subtitulo>
          <Tarjeta>
            <Hemiciclo asientos={vista.asientos} leyenda={vista.leyenda} />
          </Tarjeta>
          <Subtitulo>Por bloque</Subtitulo>
          <Text style={ficha.secundario}>Abrí un bloque para ver el voto de cada integrante.</Text>
          <VotosPorBloque votos={v.votos} onLegislador={onLegislador} />
        </>
      )}
    </View>
  );
}
