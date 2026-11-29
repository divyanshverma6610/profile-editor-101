"use client";

import { useEffect, useRef } from "react";
import { effectById, paintCanvas } from "@/lib/effects";
import { makeInkSampler, sourceStore } from "@/lib/imageUtils";
import { PAPERS } from "@/lib/collection";
import { usePortraitify } from "@/lib/store";

export default function PreviewCanvas() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const paper = usePortraitify((s) => PAPERS[s.paper]);
  const effect = usePortraitify((s) => s.effect);
  const params = usePortraitify((s) => s.params[s.effect]);
  const version = usePortraitify((s) => s.version);
  const status = usePortraitify((s) => s.imageStatus);
  const def = effectById(effect);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const source = sourceStore.current;
      const ctx = canvas.current?.getContext("2d");
      if (!ctx || !source || status !== "ready") return;
      paintCanvas(ctx, def.build(1080, makeInkSampler(source, params), params), 1080, paper);
    });
    return () => cancelAnimationFrame(frame);
  }, [def, params, paper, status, version]);
  return (
    <figure className="preview-proof">
      <div className="preview-paper">
        <canvas ref={canvas} width={1080} height={1080} aria-label={`${def.label} portrait preview`} />
        {status !== "ready" && <p role="status">{status === "loading" ? "Preparing the portrait…" : "Choose a photo to begin."}</p>}
      </div>
      <figcaption><strong>{def.label}</strong><span>1080 × 1080</span></figcaption>
    </figure>
  );
}
