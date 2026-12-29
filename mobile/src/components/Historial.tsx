import { nombreDistrito, tituloDesdeMayusculas, type NivelFuente, type PersonaDetalle } from "@civitas/shared";
import { Linking, Text, TouchableOpacity } from "react-native";
import { colors, espaciado } from "../theme";
import { estilos as ficha, Subtitulo } from "./Ficha";
import { Tarjeta } from "./Tarjeta";

const ETIQUETA_NIVEL_FUENTE: Record<NivelFuente, string> = {
  A: "Fuente primaria",
  B: "Fuente secundaria",
  C: "Hemeroteca (sin verificar)",
};

type Props = Omit<PersonaDetalle, "nombre"> & { onOrganismo: (organismoId: string) => void };

export function Historial({ trayectoria, cargosPublicos, candidaturas, onOrganismo }: Props) {
  return (
    <>
      {trayectoria.length > 0 && (
        <>
          <Subtitulo>Cargos y mandatos</Subtitulo>
          {trayectoria.map((h) => (
            <Tarjeta key={h.id} style={{ marginTop: espaciado.sm }}>
              <Text style={ficha.fuerte}>
                {h.periodoTexto} · {h.cargo}
              </Text>
              <Text style={ficha.secundario}>
                {h.partido ? `${h.partido} · ` : ""}
                {h.comoLlego}
              </Text>
              {h.nota && <Text style={ficha.secundario}>{h.nota}</Text>}
              <Text style={ficha.secundario}>
                {ETIQUETA_NIVEL_FUENTE[h.nivelFuente]}: {h.fuenteDescripcion}
              </Text>
              {h.fuenteUrl && (
                <TouchableOpacity onPress={() => Linking.openURL(h.fuenteUrl!)}>
                  <Text style={{ color: colors.primario, marginTop: 4 }}>Ver fuente ↗</Text>
                </TouchableOpacity>
              )}
            </Tarjeta>
          ))}
        </>
      )}
      {cargosPublicos.length > 0 && (
        <>
          <Subtitulo>Cargos en el Estado</Subtitulo>
          {cargosPublicos.map((c) => (
            <TouchableOpacity key={c.id} onPress={() => onOrganismo(c.organismoId)}>
              <Tarjeta style={{ marginTop: espaciado.sm }}>
                <Text style={ficha.fuerte}>
                  {c.cargo} · {c.organismoNombre}
                </Text>
                <Text style={ficha.secundario}>
                  {c.desde ? new Date(c.desde).toLocaleDateString("es-AR", { timeZone: "UTC" }) : "?"} →{" "}
                  {c.hasta ? new Date(c.hasta).toLocaleDateString("es-AR", { timeZone: "UTC" }) : "en funciones"}
                </Text>
              </Tarjeta>
            </TouchableOpacity>
          ))}
        </>
      )}
      {candidaturas.length > 0 && (
        <>
          <Subtitulo>Candidaturas</Subtitulo>
          <Text style={ficha.secundario}>Fuente: Cámara Nacional Electoral.</Text>
          {candidaturas.map((c) => (
            <Tarjeta key={c.id} style={{ marginTop: espaciado.sm }}>
              <Text style={ficha.fuerte}>
                {c.anio} ·{" "}
                {c.camara ? (c.camara === "SENADO" ? "Senado" : "Diputados") : tituloDesdeMayusculas(c.cargo)} ·{" "}
                {nombreDistrito(c.distrito)}
              </Text>
              <Text style={ficha.secundario}>
                {tituloDesdeMayusculas(c.agrupacion)} · {c.subcategoria.toLowerCase()}
                {c.posicion !== null ? ` (posición ${c.posicion})` : ""}
              </Text>
            </Tarjeta>
          ))}
        </>
      )}
    </>
  );
}
