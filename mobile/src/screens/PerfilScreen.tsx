import { AVISO_FALTA_PROVINCIA, faltaProvincia, mensajeErrorPerfil, problemaPerfil } from "@civitas/shared";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Boton } from "../components/Boton";
import { CampoProvincia } from "../components/CampoProvincia";
import { useAuth } from "../features/auth/AuthContext";
import { apiClient } from "../lib/apiClient";
import { colors, espaciado } from "../theme";

export function PerfilScreen() {
  const { perfil, setPerfil } = useAuth();
  const { data: temas } = useQuery({ queryKey: ["temas"], queryFn: () => apiClient.listarTemas() });

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [zonaGeografica, setZonaGeografica] = useState("");
  const [temasPrioritarios, setTemasPrioritarios] = useState<string[]>([]);
  const [notif, setNotif] = useState({ notifVotaciones: true, notifPropuestas: true, notifCalendario: true });
  const [guardado, setGuardado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!perfil) return;
    setNombre(perfil.nombre);
    setApellido(perfil.apellido ?? "");
    setZonaGeografica(faltaProvincia(perfil) ? "" : perfil.zonaGeografica!);
    setTemasPrioritarios(perfil.temasPrioritarios);
    setNotif({
      notifVotaciones: perfil.notifVotaciones,
      notifPropuestas: perfil.notifPropuestas,
      notifCalendario: perfil.notifCalendario,
    });
  }, [perfil]);

  function toggleTema(temaId: string) {
    setTemasPrioritarios((actual) =>
      actual.includes(temaId) ? actual.filter((id) => id !== temaId) : [...actual, temaId],
    );
  }

  async function onGuardar() {
    const problema = problemaPerfil({ nombre, apellido, zonaGeografica });
    setError(problema);
    setGuardado(false);
    if (problema) return;
    setEnviando(true);
    try {
      const actualizado = await apiClient.actualizarPerfil({
        nombre,
        apellido,
        zonaGeografica,
        temasPrioritarios,
        ...notif,
      });
      setPerfil(actualizado);
      setGuardado(true);
    } catch (err) {
      setError(mensajeErrorPerfil(err, "No pudimos guardar los cambios. Intentá de nuevo."));
    } finally {
      setEnviando(false);
    }
  }

  if (!perfil) return <Text style={estilos.cargando}>Cargando…</Text>;

  return (
    <ScrollView style={estilos.contenedor} contentContainerStyle={{ padding: espaciado.xl }}>
      <Text style={estilos.email}>{perfil.email}</Text>
      {faltaProvincia(perfil) && <Text style={estilos.aviso}>{AVISO_FALTA_PROVINCIA}</Text>}
      <Text style={estilos.label}>Nombre</Text>
      <TextInput style={estilos.input} value={nombre} onChangeText={setNombre} />
      <Text style={estilos.label}>Apellido</Text>
      <TextInput style={estilos.input} value={apellido} onChangeText={setApellido} />
      <Text style={estilos.label}>Provincia</Text>
      <CampoProvincia valor={zonaGeografica} alCambiar={setZonaGeografica} />

      <Text style={estilos.label}>Temas prioritarios</Text>
      <View style={estilos.chips}>
        {temas?.map((t) => {
          const activo = temasPrioritarios.includes(t.id);
          return (
            <TouchableOpacity
              key={t.id}
              onPress={() => toggleTema(t.id)}
              style={[estilos.chip, activo && estilos.chipActivo]}
            >
              <Text style={activo ? estilos.chipTextoActivo : estilos.chipTexto}>{t.nombre}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={estilos.label}>Avisarme cuando…</Text>
      {(
        [
          ["notifVotaciones", "vote un legislador que sigo"],
          ["notifPropuestas", "cambie una propuesta favorita"],
          ["notifCalendario", "se acerque una elección"],
        ] as const
      ).map(([campo, texto]) => (
        <View key={campo} style={estilos.filaSwitch}>
          <Text style={{ color: colors.texto, flex: 1 }}>{texto}</Text>
          <Switch value={notif[campo]} onValueChange={(v) => setNotif((actual) => ({ ...actual, [campo]: v }))} />
        </View>
      ))}

      {error && <Text style={estilos.error}>{error}</Text>}
      {guardado && <Text style={estilos.ok}>Perfil actualizado.</Text>}
      <Boton titulo="Guardar cambios" onPress={onGuardar} cargando={enviando} disabled={!nombre.trim()} />
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colors.fondo },
  cargando: { padding: espaciado.xl, color: colors.textoSecundario },
  email: { color: colors.textoSecundario, marginBottom: espaciado.lg },
  aviso: { color: colors.texto, fontWeight: "600", lineHeight: 20, marginBottom: espaciado.lg },
  label: { color: colors.texto, fontWeight: "600", marginBottom: espaciado.xs },
  input: {
    borderWidth: 1,
    borderColor: colors.borde,
    borderRadius: 8,
    padding: espaciado.md,
    marginBottom: espaciado.md,
    backgroundColor: colors.superficie,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: espaciado.sm, marginBottom: espaciado.lg },
  chip: {
    borderWidth: 1,
    borderColor: colors.borde,
    borderRadius: 16,
    paddingVertical: espaciado.xs,
    paddingHorizontal: espaciado.md,
    backgroundColor: colors.superficie,
  },
  chipActivo: { backgroundColor: colors.primario, borderColor: colors.primario },
  chipTexto: { color: colors.texto },
  chipTextoActivo: { color: "#fff" },
  error: { color: colors.error, marginBottom: espaciado.sm },
  filaSwitch: { flexDirection: "row", alignItems: "center", marginBottom: espaciado.sm },
  ok: { color: colors.ok, marginBottom: espaciado.sm },
});
