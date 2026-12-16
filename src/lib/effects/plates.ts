import { clamp01 } from "../utils";
import type { Prim } from "./primitives";
import type { EffectParams, InkSampler } from "./types";

// Each undulating ribbon has two sampled edges, so it also exports as an SVG path.
export function buildEngraving(size: number, ink: InkSampler, p: EffectParams): Prim[] {
  const rows = Math.round(12 + p.density * 0.65);
  const pitch = size / rows;
  const ribbons: Prim[] = [];
  for (let row = -rows / 2; row < rows + 4; row++) {
    const top = [],
      bottom = [];
    for (let step = 0; step <= 400; step++) {
      const u = step / 400;
      const v = row / rows + u * 0.36 + 0.027 * Math.sin(u * 13 + (row / rows) * 4);
      const half = (pitch * clamp01(ink(u, v) * (0.48 + p.strokeWeight * 0.21))) / 2;
      top.push(u * size, v * size - half);
      bottom.push(v * size + half, u * size);
    }
    ribbons.push({ kind: "ribbon", pts: top.concat(bottom.reverse()) });
  }
  return ribbons;
}

type Plate = "screenprint" | "risograph" | "cyanotype";
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

// Rotate two dot screens in opposite directions. Precomputation keeps trigonometry
// out of the inner loop as the user adjusts density.
function screen(size: number, density: number, angle: number) {
  const freq = (2 * Math.PI * (density + 8)) / size;
  const cos = freq * Math.cos(angle),
    sin = freq * Math.sin(angle);
  const table = Float32Array.from({ length: 1024 }, (_, i) => Math.cos((i * Math.PI) / 512));
  return (x: number, y: number) => {
    const u = (((x * cos + y * sin) * 512) / Math.PI) & 1023;
    const v = (((y * cos - x * sin) * 512) / Math.PI) & 1023;
    return 0.5 + 0.25 * (table[u] + table[v]);
  };
}

export function printPlate(
  type: Plate,
  ctx: CanvasRenderingContext2D,
  size: number,
  ink: InkSampler,
  p: EffectParams,
  paper: string,
  color: string,
) {
  const frame = ctx.createImageData(size, size);
  const pixels = frame.data;
  const base = rgb(paper),
    dye = rgb(color);
  const overprint = [255, 77, 46];
  const dots = screen(size, p.density, 0.49);
  const second = screen(size, p.density, -0.26);
  const gain = 0.52 + p.strokeWeight * 0.19;
  const offset = 1.6 / p.density;
  // The grain is deterministic across live preview, print samples and downloads.
  let seed = 47111;
  function noise() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296 - 0.5;
  }
  let i = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size,
        v = y / size;
      const tone = clamp01(ink(u, v) * gain);
      const grain = noise() + noise();
      let coverage,
        red = 0;
      if (type === "cyanotype") {
        const wash = tone * (2 - tone);
        coverage = clamp01(wash + grain * (0.32 - p.density * 0.0013) * wash * (1.2 - wash) * 3);
      } else if (type === "risograph") {
        const shifted = ink(u + offset, v - offset * 0.3);
        red = clamp01((shifted * 1.6 - second(x, y) + grain * 0.4) * 5) * Math.min(1, shifted * 10);
        coverage = clamp01((tone * 1.65 - 0.56 - dots(x, y) + grain * 0.32) * 6);
      } else {
        const screenTone = clamp01(0.5 + (tone - dots(x, y) + grain * 0.23) * 6);
        coverage = clamp01((0.8 * screenTone + 0.2 * tone + grain * 0.17) * Math.min(1, tone * 10));
      }
      const shadow = type === "screenprint" ? 1.18 - 0.57 * tone * tone * tone : 1;
      for (let channel = 0; channel < 3; channel++) {
        const under = base[channel] * (1 - red) + overprint[channel] * red;
        let pigment = dye[channel] * shadow;
        if (type === "cyanotype") pigment *= 2.4 - 1.6 * coverage;
        if (type === "risograph") pigment *= 1 - red * (channel === 2 ? 0.46 : 0.74);
        pixels[i++] = under + (pigment - under) * coverage;
      }
      pixels[i++] = 255;
    }
  }
  ctx.putImageData(frame, 0, 0);
}
