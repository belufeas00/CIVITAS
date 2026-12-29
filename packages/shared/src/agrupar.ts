export function agruparPor<T>(lista: T[], clave: (item: T) => string): [string, T[]][] {
  const grupos = new Map<string, T[]>();
  for (const item of lista) {
    const k = clave(item);
    if (!grupos.has(k)) grupos.set(k, []);
    grupos.get(k)!.push(item);
  }
  return [...grupos];
}
