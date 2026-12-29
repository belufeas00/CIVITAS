import { ApiError } from "@civitas/shared";
import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { Component, type ReactNode } from "react";
import { Text, View } from "react-native";
import { colors, espaciado } from "../theme";
import { Boton } from "./Boton";

class Limite extends Component<{ children: ReactNode; alReintentar: () => void }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    const noExiste = error instanceof ApiError && error.status === 404;
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          padding: espaciado.xl,
          gap: espaciado.lg,
          backgroundColor: colors.fondo,
        }}
      >
        <Text style={{ textAlign: "center", color: colors.texto }}>
          {noExiste
            ? "No encontramos lo que buscás. Puede que ya no exista."
            : "No pudimos cargar esta pantalla. Revisá tu conexión y volvé a intentar."}
        </Text>
        {!noExiste && (
          <Boton
            titulo="Reintentar"
            onPress={() => {
              this.props.alReintentar();
              this.setState({ error: null });
            }}
          />
        )}
      </View>
    );
  }
}

export function LimiteError({ children }: { children: ReactNode }) {
  return (
    <QueryErrorResetBoundary>{({ reset }) => <Limite alReintentar={reset}>{children}</Limite>}</QueryErrorResetBoundary>
  );
}
