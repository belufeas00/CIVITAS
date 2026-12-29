import type { NodoOrganigrama } from "./types";

export interface FotoAutoridad {
  archivo: string;
  proporcion: number;
  autor: string;
  licencia: string;
  fuente: string;
}

export const FOTOS_AUTORIDADES: Record<string, FotoAutoridad> = {
  "Javier Gerardo Milei": {
    archivo: "/autoridades/javier-milei.jpg",
    proporcion: 1.32,
    autor: "Cancillería Argentina",
    licencia: "CC BY 2.0",
    fuente: "https://commons.wikimedia.org/wiki/File:Javier_Milei_en_el_Sal%C3%B3n_Blanco_2_(cropped).jpg",
  },
  "Diego César Santilli": {
    archivo: "/autoridades/diego-santilli.jpg",
    proporcion: 1.26,
    autor: "Defensoría del Pueblo de la Ciudad de Buenos Aires",
    licencia: "CC BY-SA 4.0",
    fuente: "https://commons.wikimedia.org/wiki/File:DefPuebloCABA_-_Amor,_Santilli_(cropped).jpg",
  },
  "Pablo Quirno": {
    archivo: "/autoridades/pablo-quirno.jpg",
    proporcion: 1.39,
    autor: "Embajada de EE. UU. en Argentina",
    licencia: "CC BY 2.0",
    fuente: "https://commons.wikimedia.org/wiki/File:Meeting_with_Secretary_of_Finance_Pablo_Quirno_(cropped).jpg",
  },
  "Carlos Alberto Presti": {
    archivo: "/autoridades/carlos-presti.jpg",
    proporcion: 1.34,
    autor: "Ministerio de Defensa de la Nación Argentina",
    licencia: "CC BY-SA 4.0",
    fuente: "https://commons.wikimedia.org/wiki/File:Carlos_presti_2026_(cropped).jpg",
  },
  "Luis Andrés Caputo": {
    archivo: "/autoridades/luis-caputo.jpg",
    proporcion: 1.12,
    autor: "Gobierno argentino (argentina.gob.ar)",
    licencia: "CC BY-SA 4.0",
    fuente: "https://commons.wikimedia.org/wiki/File:Luis_Caputo.jpg",
  },
  "Juan Bautista Mahiques": {
    archivo: "/autoridades/juan-bautista-mahiques.jpg",
    proporcion: 1.15,
    autor: "Silvia Mercado",
    licencia: "CC0",
    fuente: "https://commons.wikimedia.org/wiki/File:Ministro_Juan_Bautista_Mahiques.jpg",
  },
  "Alejandra Susana Monteoliva": {
    archivo: "/autoridades/alejandra-monteoliva.jpg",
    proporcion: 1.47,
    autor: "Gobierno argentino (argentina.gob.ar)",
    licencia: "CC BY 4.0",
    fuente: "https://commons.wikimedia.org/wiki/File:CeremoniaPromoci%C3%B3nLXV_(cropped).jpg",
  },
  "Sandra Viviana Pettovello": {
    archivo: "/autoridades/sandra-pettovello.jpg",
    proporcion: 1.21,
    autor: "Gobierno argentino (argentina.gob.ar)",
    licencia: "CC BY-SA 4.0",
    fuente: "https://commons.wikimedia.org/wiki/File:Pettovellofrigerio_(cropped)2.jpg",
  },
  "Federico Sturzenegger": {
    archivo: "/autoridades/federico-sturzenegger.jpg",
    proporcion: 1.07,
    autor: "Quintovp",
    licencia: "CC BY-SA 3.0",
    fuente: "https://commons.wikimedia.org/wiki/File:Federico_Sturzenegger.JPG",
  },
  "Victoria Eugenia Villarruel": {
    archivo: "/autoridades/victoria-villarruel.jpg",
    proporcion: 1.59,
    autor: "Senado de la Nación Argentina",
    licencia: "CC BY-SA 4.0",
    fuente: "https://commons.wikimedia.org/wiki/File:Victoria_villarruel_2025_(cropped).jpg",
  },
  "Horacio Daniel Rosatti": {
    archivo: "/autoridades/horacio-rosatti.jpg",
    proporcion: 1.82,
    autor: "Senado de la Nación Argentina",
    licencia: "Dominio público",
    fuente: "https://commons.wikimedia.org/wiki/File:Horacio_Rosatti_at_Inauguration_of_Javier_Milei.jpg",
  },
  "Carlos Fernando Rosenkrantz": {
    archivo: "/autoridades/carlos-rosenkrantz.jpg",
    proporcion: 1.32,
    autor: "Embajada de EE. UU. en Argentina",
    licencia: "CC BY 2.0",
    fuente: "https://commons.wikimedia.org/wiki/File:Rosenkrantz_juez.jpg",
  },
  "Ricardo Luis Lorenzetti": {
    archivo: "/autoridades/ricardo-lorenzetti.jpg",
    proporcion: 0.67,
    autor: "Martin Kraut/CIJ",
    licencia: "CC BY-SA 3.0",
    fuente: "https://commons.wikimedia.org/wiki/File:Lorenzetti_conferencias_las_americas.JPG",
  },
  "Mario Iván Lugones": {
    archivo: "/autoridades/mario-lugones.jpg",
    proporcion: 1.22,
    autor: "Embajada de EE. UU. en Argentina",
    licencia: "CC BY 2.0",
    fuente: "https://commons.wikimedia.org/wiki/File:Mario_Lugones_(2025)_(cropped).jpg",
  },
  "Martín Alexis Menem": {
    archivo: "/autoridades/martin-menem.jpg",
    proporcion: 1.17,
    autor: "Cámara de Diputados de la Nación",
    licencia: "Dominio público",
    fuente: "https://commons.wikimedia.org/wiki/File:MenemMartin.jpg",
  },
  "Cecilia Moreau": {
    archivo: "/autoridades/cecilia-moreau.jpg",
    proporcion: 1.12,
    autor: "Cámara de Diputados de la Nación",
    licencia: "Dominio público",
    fuente: "https://commons.wikimedia.org/wiki/File:Cecilia_Moreau_2022_(cropped).jpg",
  },
  "Luis Petri": {
    archivo: "/autoridades/luis-petri.jpg",
    proporcion: 1.14,
    autor: "Gobierno argentino (argentina.gob.ar)",
    licencia: "CC BY 4.0",
    fuente: "https://commons.wikimedia.org/wiki/File:LuisPetri.jpg",
  },
};

export function iniciales(nombre: string) {
  const palabras = nombre.split(" ").filter((p) => p.length > 2);
  return [palabras[0], palabras.at(-1)].map((p) => p?.[0] ?? "").join("");
}

export function separarPresidencia(camara: NodoOrganigrama): {
  preside: NodoOrganigrama;
  vices: NodoOrganigrama | null;
} {
  const preside = camara.titulares.filter((t) => t.cargo.startsWith("Presiden"));
  const vices = camara.titulares.filter((t) => t.cargo.startsWith("Vicepresiden"));
  if (preside.length === 0) return { preside: camara, vices: null };
  return {
    preside: { ...camara, titulares: preside },
    vices: vices.length > 0 ? { ...camara, titulares: vices } : null,
  };
}

export function principalesDelEstado(arbol: NodoOrganigrama[]) {
  const presidencia = arbol.find((n) => n.tipo === "PRESIDENCIA");
  return {
    presidencia,
    jefatura: presidencia?.hijos.filter((n) => n.tipo === "JEFATURA_DE_GABINETE") ?? [],
    ministerios: presidencia?.hijos.filter((n) => n.tipo === "MINISTERIO") ?? [],
    camaras: arbol
      .filter((n) => n.poder === "LEGISLATIVO")
      .flatMap((n) => [n, ...n.hijos])
      .filter((n) => n.tipo === "CAMARA_LEGISLATIVA"),
    tribunales: arbol.filter((n) => n.tipo === "TRIBUNAL"),
  };
}
