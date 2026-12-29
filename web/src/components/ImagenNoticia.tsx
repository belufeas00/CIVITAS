import { useState } from "react";

export function ImagenNoticia({ src }: { src: string }) {
  const [falla, setFalla] = useState<string | null>(null);
  if (falla === src) return null;
  return <img className="imagen-noticia" src={src} alt="" loading="lazy" onError={() => setFalla(src)} />;
}
