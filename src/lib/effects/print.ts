import type { Prim } from "./primitives";
import type { EffectParams, InkSampler } from "./types";

function gridSize(density: number) {
  return Math.round(26 + (density - 20) / 180 * 86);
}

export function buildCrosshatch(size: number, ink: InkSampler, p: EffectParams): Prim[] {
  const cols = gridSize(p.density);
  const cell = size / cols;
  const marks: Prim[] = [];
  for (let row = 0; row < cols; row++) {
    for (let col = 0; col < cols; col++) {
      const x = (col + 0.5) * cell;
      const y = (row + 0.5) * cell;
      const tone = ink(x / size, y / size);
      const w = cell * (0.025 + 0.12 * p.strokeWeight * tone ** 1.2);
      const length = cell * Math.min(0.5, tone * 1.2);
      if (tone > 0.06) marks.push({ kind: "polyline", w, pts: [x-length, y+length, x+length, y-length] });
      if (tone > 0.48) {
        const cross = (tone - 0.48) * cell;
        marks.push({ kind: "polyline", w, pts: [x-cross, y-cross, x+cross, y+cross] });
      }
    }
  }
  return marks;
}

export function buildMosaic(size: number, ink: InkSampler, p: EffectParams): Prim[] {
  const cols = Math.round(gridSize(p.density) * 0.65);
  const cell = size / cols;
  const marks: Prim[] = [];
  for (let row = 0; row < cols; row++) {
    for (let col = 0; col < cols; col++) {
      const x = (col + 0.5) * cell;
      const y = (row + 0.5) * cell;
      const side = cell * Math.min(1, Math.sqrt(ink(x / size, y / size)) * (0.68 + 0.14 * p.strokeWeight));
      if (side > 0.1) marks.push({ kind: "square", x: x - side / 2, y: y - side / 2, side });
    }
  }
  return marks;
}

// Floyd–Steinberg diffusion carries each quantization error into the next cells.
export function buildDither(size: number, ink: InkSampler, p: EffectParams): Prim[] {
  const cols = gridSize(p.density);
  const cell = size / cols;
  const side = cell * (0.65 + 0.1 * p.strokeWeight);
  const errors = new Float32Array((cols + 2) * (cols + 1));
  const stride = cols + 2;
  const marks: Prim[] = [];
  for (let row = 0; row < cols; row++) {
    for (let col = 0; col < cols; col++) {
      const x = (col + 0.5) * cell;
      const y = (row + 0.5) * cell;
      const i = row * stride + col + 1;
      const tone = ink(x / size, y / size) + errors[i];
      const solid = tone >= 0.5;
      if (solid) marks.push({ kind: "square", x: x - side / 2, y: y - side / 2, side });
      const error = (tone - Number(solid)) / 16;
      errors[i + 1] += error * 7;
      errors[i + stride - 1] += error * 3;
      errors[i + stride] += error * 5;
      errors[i + stride + 1] += error;
    }
  }
  return marks;
}

// Marching squares traces continuous iso-luminance lines across neighboring cells.
export function buildContours(size: number, ink: InkSampler, p: EffectParams): Prim[] {
  const cols = gridSize(p.density);
  const cell = size / cols;
  const stride = cols + 1;
  const field = Float32Array.from({ length: stride * stride }, (_, i) =>
    ink((i % stride) / cols, Math.floor(i / stride) / cols));
  const levels = Math.round(4 + (p.density - 20) / 180 * 9);
  const marks: Prim[] = [];
  for (let row = 0; row < cols; row++) {
    for (let col = 0; col < cols; col++) {
      const i = row * stride + col;
      const corners = [field[i], field[i+1], field[i+stride+1], field[i+stride]];
      const points = [[col, row], [col+1, row], [col+1, row+1], [col, row+1]];
      for (let level = 1; level <= levels; level++) {
        const tone = level / (levels + 1);
        const hits: number[] = [];
        for (let a = 0; a < 4; a++) {
          const b = (a + 1) % 4;
          if ((corners[a] >= tone) === (corners[b] >= tone)) continue;
          const t = (tone - corners[a]) / (corners[b] - corners[a]);
          hits.push(...points[a].map((v, axis) => (v + t * (points[b][axis] - v)) * cell));
        }
        if (hits.length === 8 && (corners.reduce((a,b) => a+b) / 4 >= tone) !== (corners[0] >= tone)) {
          hits.push(...hits.splice(0, 2));
        }
        for (let j = 0; j < hits.length; j += 4) {
          marks.push({ kind: "polyline", pts: hits.slice(j,j+4), w: size / 540 * p.strokeWeight });
        }
      }
    }
  }
  return marks;
}
