import type { EffectId } from "./effects/types";

export const PAPERS = {
  Chalk: "#FFFFFF",
  Lilac: "#C6A8F4",
  Apricot: "#EABBA6",
  Sage: "#BED1B1",
  Sky: "#ADC7DD",
} as const;

export type Paper = keyof typeof PAPERS;
export type Family = "Texture" | "Linework" | "Type";

export const COLLECTION = [
  { id: "halftone", family: "Texture", paper: "Lilac", photo: "muse" },
  { id: "crosshatch", family: "Linework", paper: "Apricot", photo: "male" },
  { id: "dither", family: "Texture", paper: "Sage", photo: "studio" },
  { id: "contours", family: "Linework", paper: "Sky", photo: "outdoors" },
  { id: "mosaic", family: "Texture", paper: "Apricot", photo: "studio" },
  { id: "spiral", family: "Linework", paper: "Sky", photo: "male" },
  { id: "dots", family: "Texture", paper: "Sage", photo: "outdoors" },
  { id: "lines", family: "Linework", paper: "Lilac", photo: "muse" },
  { id: "waveform", family: "Linework", paper: "Chalk", photo: "studio" },
  { id: "ascii", family: "Type", paper: "Apricot", photo: "male" },
] as const satisfies ReadonlyArray<{ id: EffectId; family: Family; paper: Paper; photo: string }>;

export type Study = typeof COLLECTION[number];
