import type { Paper } from "./collection";
import { create } from "zustand";
import type { EffectId, EffectParams } from "./effects";

export const DEFAULTS: Record<EffectId, EffectParams> = {
  crosshatch: { density: 156, strokeWeight: 2.2, contrast: 15, invert: false },
  mosaic: { density: 126, strokeWeight: 2.3, contrast: 18, invert: false },
  dither: { density: 152, strokeWeight: 3.4, contrast: 12, invert: false },
  contours: { density: 90, strokeWeight: 1.5, contrast: 8, invert: false },
  spiral: { density: 96, strokeWeight: 1.6, contrast: 25, invert: false },
  lines: { density: 110, strokeWeight: 1.4, contrast: 25, invert: false },
  dots: { density: 82, strokeWeight: 1.8, contrast: 25, invert: false },
  halftone: { density: 174, strokeWeight: 3.9, contrast: 7, invert: false },
  waveform: { density: 100, strokeWeight: 1.4, contrast: 25, invert: false },
  ascii: { density: 74, strokeWeight: 1.2, contrast: 25, invert: false },
};

export type ImageStatus = "empty" | "loading" | "ready";

export interface PendingSource {
  url: string;
  name: string;
}

interface PortraitifyState {
  paper: Paper;
  setPaper: (paper: Paper) => void;
  demoPhoto: string;
  setDemoPhoto: (demoPhoto: string) => void;
  ownPhoto: boolean;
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
  paper: "Lilac",
  setPaper: (paper) => set({ paper }),
  demoPhoto: "muse",
  setDemoPhoto: (demoPhoto) => set({ demoPhoto }),
  ownPhoto: false,
  effect: "halftone",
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
