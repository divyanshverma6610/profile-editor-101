import { buildAscii } from "./ascii";
import { buildDots } from "./dots";
import { buildHalftone } from "./halftone";
import { buildLines } from "./lines";
import { buildEngraving, printPlate } from "./plates";
import { paintCanvas, type Prim } from "./primitives";
import { buildContours, buildCrosshatch, buildDither, buildMosaic } from "./print";
import { buildSpiral } from "./spiral";
import type { EffectId, EffectParams, InkSampler } from "./types";
import { buildWaveform } from "./waveform";

export type EffectDef = { label: string } & (
  | { id: "screenprint" | "risograph" | "cyanotype"; svg: false; build?: never }
  | { id: EffectId; svg: boolean; build: (size: number, ink: InkSampler, p: EffectParams) => Prim[] }
);

export function renderPrint(
  ctx: CanvasRenderingContext2D,
  size: number,
  def: EffectDef,
  ink: InkSampler,
  params: EffectParams,
  paper: string,
  color: string,
) {
  if (def.build) paintCanvas(ctx, def.build(size, ink, params), size, paper, color);
  else printPlate(def.id, ctx, size, ink, params, paper, color);
}

export const EFFECTS: EffectDef[] = [
  { id: "screenprint", label: "Screenprint", svg: false },
  { id: "engraving", label: "Engraving", svg: true, build: buildEngraving },
  { id: "risograph", label: "Risograph", svg: false },
  { id: "cyanotype", label: "Cyanotype", svg: false },
  { id: "crosshatch", label: "Crosshatch", svg: true, build: buildCrosshatch },
  { id: "mosaic", label: "Mosaic", svg: true, build: buildMosaic },
  { id: "dither", label: "Dither", svg: true, build: buildDither },
  { id: "contours", label: "Contours", svg: true, build: buildContours },
  { id: "spiral", label: "Spiral", svg: false, build: buildSpiral },
  { id: "lines", label: "Lines", svg: true, build: buildLines },
  { id: "dots", label: "Dots", svg: true, build: buildDots },
  { id: "halftone", label: "Halftone", svg: true, build: buildHalftone },
  { id: "waveform", label: "Waveform", svg: true, build: buildWaveform },
  { id: "ascii", label: "ASCII", svg: true, build: buildAscii },
];

export const effectById = (id: EffectId): EffectDef => EFFECTS.find((e) => e.id === id) ?? EFFECTS[0];

export const effectIndex = (id: EffectId): number => EFFECTS.findIndex((e) => e.id === id);

export * from "./types";
export { buildSvg, paintCanvas } from "./primitives";
export type { Prim } from "./primitives";
