export const recortarTexto = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.normalize("NFC").trim().replace(/\s+/g, " ") : value;
