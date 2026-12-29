import { useEffect, type ReactNode } from "react";

export function H1({ children, titulo }: { children: ReactNode; titulo?: string }) {
  const texto = titulo ?? (typeof children === "string" ? children : "");
  useEffect(() => {
    document.title = texto ? `${texto} · CIVITAS` : "CIVITAS";
    return () => {
      document.title = "CIVITAS";
    };
  }, [texto]);
  return <h1>{children}</h1>;
}
