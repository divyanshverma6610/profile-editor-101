"use client";

import { useEffect, useRef, useState } from "react";
import { Columns2 } from "lucide-react";
import { effectById, renderPrint } from "@/lib/effects";
import { makeInkSampler, sourceStore } from "@/lib/imageUtils";
import { INKS, PAPERS } from "@/lib/collection";
import { usePortraitify } from "@/lib/store";

export default function PreviewCanvas() {
  const [compare, setCompare] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const paper = usePortraitify((s) => PAPERS[s.paper]);
  const color = usePortraitify((s) => INKS[s.ink]);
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
      if (compare) ctx.drawImage(source.original, 0, 0, 1080, 1080);
      else renderPrint(ctx, 1080, def, makeInkSampler(source, params), params, paper, color);
    });
    return () => cancelAnimationFrame(frame);
  }, [compare, def, params, paper, color, status, version]);
  return (
    <figure className="preview-proof">
      <div className="preview-paper">
        <canvas
          ref={canvas}
          width={1080}
          height={1080}
          aria-label={compare ? "Original photo" : `${def.label} portrait preview`}
        />
        {status !== "ready" && (
          <p role="status">{status === "loading" ? "Preparing the portrait…" : "Choose a photo to begin."}</p>
        )}
      </div>
      <figcaption>
        <strong>{compare ? "Original" : def.label}</strong>
        <button
          className="compare"
          type="button"
          aria-pressed={compare}
          disabled={status !== "ready"}
          onClick={() => setCompare(!compare)}
          onBlur={() => setCompare(false)}
        >
          <Columns2 size={14} />
          Compare
        </button>
        <span>1080 × 1080</span>
      </figcaption>
    </figure>
  );
}
