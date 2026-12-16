import type { EffectId } from "./effects/types";

export const PAPERS = {
  Chalk: "#ffffff",
  Ivory: "#fff3dc",
  Sky: "#c6e4ff",
  Lilac: "#d6c4f8",
  Apricot: "#ffb596",
  Sage: "#cee4be",
} as const;

export const INKS = {
  Cobalt: "#153de1",
  Carbon: "#10131b",
  Midnight: "#072e68",
  Vermilion: "#d93212",
  Pine: "#005044",
  Plum: "#632897",
} as const;

export type Paper = keyof typeof PAPERS;
export type Ink = keyof typeof INKS;
export type Family = "Texture" | "Linework" | "Type";

export interface Study {
  id: EffectId;
  family: Family;
  paper: Paper;
  ink: Ink;
  photo: string;
}

export const COLLECTION: Study[] = [
  { id: "screenprint", family: "Texture", paper: "Chalk", ink: "Cobalt", photo: "muse" },
  { id: "engraving", family: "Linework", paper: "Ivory", ink: "Carbon", photo: "male" },
  { id: "risograph", family: "Texture", paper: "Ivory", ink: "Cobalt", photo: "studio" },
  { id: "halftone", family: "Texture", paper: "Sky", ink: "Midnight", photo: "sound" },
  { id: "dither", family: "Texture", paper: "Sage", ink: "Pine", photo: "outdoors" },
  { id: "spiral", family: "Linework", paper: "Chalk", ink: "Vermilion", photo: "muse" },
  { id: "cyanotype", family: "Texture", paper: "Chalk", ink: "Midnight", photo: "male" },
  { id: "ascii", family: "Type", paper: "Lilac", ink: "Carbon", photo: "studio" },
  { id: "lines", family: "Linework", paper: "Chalk", ink: "Cobalt", photo: "sound" },
  { id: "mosaic", family: "Texture", paper: "Apricot", ink: "Carbon", photo: "male" },
  { id: "crosshatch", family: "Linework", paper: "Sky", ink: "Midnight", photo: "muse" },
  { id: "dots", family: "Texture", paper: "Ivory", ink: "Vermilion", photo: "outdoors" },
  { id: "waveform", family: "Linework", paper: "Chalk", ink: "Midnight", photo: "studio" },
  { id: "contours", family: "Linework", paper: "Lilac", ink: "Plum", photo: "sound" },
];

export const FEATURED = ["screenprint", "engraving", "risograph", "cyanotype"].map(
  (id) =>
    ({
      ...COLLECTION.find((study) => study.id === id)!,
      photo: "sound",
      paper: "Chalk",
      ink: id === "cyanotype" ? "Midnight" : "Cobalt",
    }) satisfies Study,
);
