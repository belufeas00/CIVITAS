import { coincide, nombreLegible, palabrasBuscadas, type NodoOrganigrama } from "@civitas/shared";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Pressable, Text, TextInput } from "react-native";
import { Enlace, estilos as ficha, Pagina, Subtitulo } from "../components/Ficha";
import { ListaActividades } from "../components/ListaActividades";
import { ResultadoLegislativo } from "../components/ResultadoLegislativo";
import { ResultadoPersona } from "../components/ResultadoPersona";
import { Tarjeta } from "../components/Tarjeta";
import { apiClient } from "../lib/apiClient";
import { useBusqueda } from "../lib/useBusqueda";
import { SECCIONES, type Destino } from "../navigation/secciones";
import type { RootStackParamList } from "../navigation/types";
import { colors, espaciado } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Buscar">;
type Resultado = { clave: string; titulo: string; detalle?: string | null; abrir: () => void };

const POR_GRUPO = 5;

const aplanar = (nodos: NodoOrganigrama[]): NodoOrganigrama[] => nodos.flatMap((n) => [n, ...aplanar(n.hijos)]);

function Grupo(props: { titulo: string; total: number; verTodo?: () => void; children: ReactNode }) {
  const { titulo, total, verTodo, children } = props;
  return (
    <>
      <Subtitulo>
        {titulo} ({total.toLocaleString("es-AR")})
      </Subtitulo>
      {children}
      {verTodo && total > POR_GRUPO && <Enlace texto="Ver todos los resultados →" onPress={verTodo} />}
    </>
  );
}

function Lista({ titulo, resultados }: { titulo: string; resultados: Resultado[] }) {
  const [todos, setTodos] = useState(false);
  const resto = resultados.length - POR_GRUPO;
  return (
    <Grupo titulo={titulo} total={resultados.length}>
      {(todos ? resultados : resultados.slice(0, POR_GRUPO)).map((r) => (
        <Pressable key={r.clave} onPress={r.abrir} accessibilityRole="button">
          <Tarjeta style={{ padding: espaciado.md, marginBottom: espaciado.sm }}>
            <Text style={ficha.fuerte}>{r.titulo}</Text>
            {!!r.detalle && <Text style={ficha.secundario}>{r.detalle}</Text>}
          </Tarjeta>
        </Pressable>
      ))}
      {!todos && resto > 0 && <Enlace texto={`Ver ${resto} más`} onPress={() => setTodos(true)} />}
    </Grupo>
  );
}

export function BuscarScreen({ navigation }: Props) {
  const { texto, setTexto, buscado } = useBusqueda();
  const palabras = palabrasBuscadas(buscado);
  const activa = buscado.length >= 2 && palabras.length > 0;
  const opciones = { enabled: activa, throwOnError: false } as const;

  const personas = useQuery({
    queryKey: ["personas", buscado],
    queryFn: () => apiClient.buscarPersonas(buscado),
    ...opciones,
    enabled: activa && buscado.length >= 3,
  });
  const leyes = useQuery({
    queryKey: ["buscar-leyes", buscado],
    queryFn: () => apiClient.listarActividadLegislativa({ query: buscado, porPagina: POR_GRUPO }),
    ...opciones,
  });
  const agenda = useQuery({
    queryKey: ["buscar-agenda", buscado],
    queryFn: () => apiClient.listarActividades({ query: buscado, porPagina: POR_GRUPO }),
    ...opciones,
  });
  const partidos = useQuery({ queryKey: ["partidos"], queryFn: () => apiClient.listarPartidos(), ...opciones });
  const temas = useQuery({ queryKey: ["temas"], queryFn: () => apiClient.listarTemas(), ...opciones });
  const elecciones = useQuery({ queryKey: ["elecciones"], queryFn: () => apiClient.listarElecciones(), ...opciones });
  const portada = useQuery({ queryKey: ["portada"], queryFn: () => apiClient.obtenerPortada(), ...opciones });
  const estado = useQuery({
    queryKey: ["organigrama", ""],
    queryFn: () => apiClient.obtenerOrganigrama(),
    ...opciones,
  });

  const consultas = [personas, leyes, agenda, partidos, temas, elecciones, portada, estado];
  const cargando = consultas.some((c) => c.isLoading);
  const algunaFallo = consultas.some((c) => c.isError);
  const filtrar = (resultados: Resultado[]) =>
    resultados.filter((r) => coincide(`${r.titulo} ${r.detalle ?? ""}`, palabras));

  const abrirGuia = (id: string) => () => navigation.navigate("Guia", { id });
  const abrirSeccion = (d: Destino) => () =>
    d.pantalla === "Guia" ? navigation.navigate("Guia", { id: d.id }) : navigation.navigate(d.pantalla);
  const guias = filtrar([
    ...(portada.data?.informate ?? []).map((f) => ({
      clave: `Guia-${f.id}`,
      titulo: f.titulo,
      detalle: f.resumen,
      abrir: abrirGuia(f.id),
    })),
    ...(portada.data?.novedades ?? []).map((n) => ({
      clave: `Guia-${n.id}`,
      titulo: n.titulo,
      detalle: n.etiqueta,
      abrir: abrirGuia(n.id),
    })),
    ...(portada.data?.noticias ?? []).map((n) => ({
      clave: `Guia-${n.id}`,
      titulo: n.titulo,
      detalle: n.resumen,
      abrir: abrirGuia(n.id),
    })),
    ...SECCIONES.flatMap((s) =>
      s.enlaces.map(({ destino, texto: titulo }) => ({
        clave: destino.pantalla === "Guia" ? `Guia-${destino.id}` : destino.pantalla,
        titulo,
        detalle: s.titulo,
        abrir: abrirSeccion(destino),
      })),
    ),
  ]).filter((r, i, todos) => todos.findIndex((x) => x.clave === r.clave) === i);
  const listas: { titulo: string; resultados: Resultado[] }[] = [
    { titulo: "Guías y secciones", resultados: guias },
    {
      titulo: "Partidos",
      resultados: filtrar(
        (partidos.data ?? []).map((p) => ({
          clave: p.id,
          titulo: p.nombre,
          detalle: p.siglas,
          abrir: () => navigation.navigate("PartidoDetalle", { partidoId: p.id }),
        })),
      ),
    },
    {
      titulo: "Temas",
      resultados: filtrar(
        (temas.data ?? []).map((t) => ({
          clave: t.id,
          titulo: t.nombre,
          detalle: t.descripcion,
          abrir: () => navigation.navigate("Temas", { temaId: t.id }),
        })),
      ),
    },
    {
      titulo: "Elecciones",
      resultados: filtrar(
        (elecciones.data ?? []).map((e) => ({
          clave: e.id,
          titulo: e.nombre,
          abrir: () => navigation.navigate("EleccionDetalle", { eleccionId: e.id }),
        })),
      ),
    },
    {
      titulo: "Organismos del Estado",
      resultados: filtrar(
        aplanar(estado.data ?? []).map((n) => ({
          clave: n.id,
          titulo: n.sigla ? `${n.nombre} (${n.sigla})` : n.nombre,
          detalle: n.titulares.map((t) => `${t.cargo}: ${nombreLegible(t.personaNombre)}`).join(" · "),
          abrir: () => navigation.navigate("OrganismoDetalle", { organismoId: n.id }),
        })),
      ),
    },
  ];
  const hayPersonas = !!personas.data?.total;
  const hayLeyes = !!leyes.data?.total;
  const hayAgenda = !!agenda.data?.total;
  const sinResultados =
    activa && !cargando && !hayPersonas && !hayLeyes && !hayAgenda && listas.every((l) => l.resultados.length === 0);

  return (
    <Pagina>
      <TextInput
        style={ficha.input}
        placeholder="Por ejemplo, ley bases"
        placeholderTextColor={colors.textoSecundario}
        accessibilityLabel="Buscar personas, leyes, partidos, organismos o temas"
        autoCorrect={false}
        autoFocus
        returnKeyType="search"
        value={texto}
        onChangeText={setTexto}
      />
      {!activa && (
        <Text style={[ficha.secundario, { marginTop: espaciado.sm }]}>
          Buscá personas, leyes, partidos, organismos, temas, elecciones o guías.
        </Text>
      )}
      {activa && cargando && <Text style={[ficha.secundario, { marginTop: espaciado.sm }]}>Buscando…</Text>}
      {sinResultados && !algunaFallo && (
        <Text style={[ficha.texto, { marginTop: espaciado.md }]}>
          No encontramos nada con “{buscado}”. Probá con otra palabra o con menos letras.
        </Text>
      )}
      {activa && !cargando && algunaFallo && (
        <Text style={ficha.aviso}>Una parte de la búsqueda no respondió: puede faltar algún resultado.</Text>
      )}
      {activa && (
        <>
          {hayPersonas && (
            <Grupo
              titulo="Personas"
              total={personas.data!.total}
              verTodo={() => navigation.navigate("Politicos", { nombre: buscado })}
            >
              {personas.data!.personas.slice(0, POR_GRUPO).map((p) => (
                <ResultadoPersona key={`${p.tipo}-${p.id}-${p.nombre}`} persona={p} navigation={navigation} />
              ))}
            </Grupo>
          )}
          {listas.map(
            (l) =>
              l.resultados.length > 0 && (
                <Lista key={`${l.titulo}-${buscado}`} titulo={l.titulo} resultados={l.resultados} />
              ),
          )}
          {hayLeyes && (
            <Grupo
              titulo="Leyes y proyectos"
              total={leyes.data!.total}
              verTodo={() => navigation.navigate("PoderLegislativo", { query: buscado })}
            >
              {leyes.data!.items.map((i) => (
                <ResultadoLegislativo
                  key={`${i.tipo}-${i.id}`}
                  item={i}
                  onPress={() => navigation.navigate("ActividadDetalle", { tipo: i.tipo, id: i.id })}
                />
              ))}
            </Grupo>
          )}
          {hayAgenda && (
            <Grupo
              titulo="Agenda"
              total={agenda.data!.total}
              verTodo={() => navigation.navigate("Agenda", { query: buscado })}
            >
              <ListaActividades
                actividades={agenda.data!.actividades}
                vacio=""
                onLegislador={(id) => navigation.navigate("LegisladorDetalle", { legisladorId: id })}
              />
            </Grupo>
          )}
        </>
      )}
    </Pagina>
  );
}
