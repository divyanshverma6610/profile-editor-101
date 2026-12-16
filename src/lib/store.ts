import { FEATURED, type Paper, type Ink } from "./collection";
import { create } from "zustand";
import type { EffectId, EffectParams } from "./effects";

export const DEFAULTS: Record<EffectId, EffectParams> = {
  screenprint: { density: 150, strokeWeight: 2.6, contrast: 6, invert: false },
  engraving: { density: 136, strokeWeight: 2.6, contrast: 6, invert: false },
  cyanotype: { density: 120, strokeWeight: 2.5, contrast: 6, invert: false },
  risograph: { density: 136, strokeWeight: 2.8, contrast: 10, invert: false },
  crosshatch: { density: 180, strokeWeight: 3.8, contrast: 16, invert: false },
  mosaic: { density: 155, strokeWeight: 2.3, contrast: 21, invert: false },
  dither: { density: 178, strokeWeight: 3.8, contrast: 17, invert: false },
  contours: { density: 132, strokeWeight: 1.1, contrast: 6, invert: false },
  spiral: { density: 146, strokeWeight: 2.6, contrast: 13, invert: false },
  lines: { density: 134, strokeWeight: 2.4, contrast: 5, invert: false },
  dots: { density: 118, strokeWeight: 3.7, contrast: 21, invert: false },
  halftone: { density: 156, strokeWeight: 3.9, contrast: 9, invert: false },
  waveform: { density: 150, strokeWeight: 2.5, contrast: 15, invert: false },
  ascii: { density: 125, strokeWeight: 3.1, contrast: 15, invert: false },
};

export type ImageStatus = "empty" | "loading" | "ready";

export interface PendingSource {
  url: string;
  name: string;
}

interface PortraitifyState {
  ink: Ink;
  setInk: (ink: Ink) => void;
  paper: Paper;
  setPaper: (paper: Paper) => void;
  demoPhoto: string;
  setDemoPhoto: (demoPhoto: string) => void;
  ownPhoto: boolean;
  useSample: () => void;
  effect: EffectId;
  params: Record<EffectId, EffectParams>;
  setEffect: (effect: EffectId) => void;
  setNumericParam: (key: "density" | "strokeWeight" | "contrast", value: number) => void;
  toggleInvert: () => void;
  resetParams: () => void;

  /** Bumped whenever a new source image is committed to sourceStore. */
  version: number;
  imageStatus: ImageStatus;
  fileName: string | null;
  beginImage: () => void;
  commitImage: (name: string, ownPhoto?: boolean) => void;
  failImage: () => void;

  pendingSource: PendingSource | null;
  openCrop: (url: string, name: string) => void;
  closeCrop: () => void;

}

export const usePortraitify = create<PortraitifyState>()((set, get) => ({
  ink: FEATURED[0].ink,
  setInk: (ink) => set({ ink }),
  paper: FEATURED[0].paper,
  setPaper: (paper) => set({ paper }),
  demoPhoto: FEATURED[0].photo,
  setDemoPhoto: (demoPhoto) => set({ demoPhoto }),
  ownPhoto: false,
  useSample: () => set({ ownPhoto: false, imageStatus: "loading", fileName: null }),
  effect: FEATURED[0].id,
  params: DEFAULTS,
  setEffect: (effect) => set({ effect }),
  setNumericParam: (key, value) => {
    const { effect, params } = get();
    set({ params: { ...params, [effect]: { ...params[effect], [key]: value } } });
  },
  toggleInvert: () => {
    const { effect, params } = get();
    set({
      params: {
        ...params,
        [effect]: { ...params[effect], invert: !params[effect].invert },
      },
    });
  },
  resetParams: () => {
    const { effect, params } = get();
    set({ params: { ...params, [effect]: { ...DEFAULTS[effect] } } });
  },

  version: 0,
  imageStatus: "empty",
  fileName: null,
  beginImage: () => set({ imageStatus: "loading" }),
  commitImage: (name, ownPhoto = true) =>
    set((s) => ({ version: s.version + 1, imageStatus: "ready", fileName: name, ownPhoto })),
  failImage: () => set({ imageStatus: "empty" }),

  pendingSource: null,
  openCrop: (url, name) => set({ pendingSource: { url, name } }),
  closeCrop: () => {
    const pending = get().pendingSource;
    if (pending) URL.revokeObjectURL(pending.url);
    set({ pendingSource: null });
  },

}));
