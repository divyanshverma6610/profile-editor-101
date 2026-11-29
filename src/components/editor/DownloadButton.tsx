"use client";

import { Download, FileCode2 } from "lucide-react";
import { useState } from "react";
import { buildSvg, effectById, paintCanvas } from "@/lib/effects";
import { exportFileName, makeInkSampler, sourceStore, triggerDownload } from "@/lib/imageUtils";
import { PAPERS } from "@/lib/collection";
import { usePortraitify } from "@/lib/store";

const EXPORT_SIZE = 1080;

/**
 * Renders the current effect at export resolution offscreen and downloads it.
 * PNG always (1080×1080, Instagram-ready); SVG when the effect's geometry
 * compiles to vector-safe primitives.
 */
export default function DownloadButton() {
  const paper = usePortraitify((s) => PAPERS[s.paper]);
  const effect = usePortraitify((s) => s.effect);
  const params = usePortraitify((s) => s.params[s.effect]);
  const imageStatus = usePortraitify((s) => s.imageStatus);
  const [busy, setBusy] = useState<"png" | "svg" | null>(null);

  const ready = imageStatus === "ready" && !!sourceStore.current;
  const def = effectById(effect);

  const run = (kind: "png" | "svg") => {
    const src = sourceStore.current;
    if (!src || busy) return;
    setBusy(kind);
    // Let the button paint its busy state before the synchronous render.
    window.setTimeout(() => {
      try {
        const ink = makeInkSampler(src, params);
        const prims = def.build(EXPORT_SIZE, ink, params);
        if (kind === "png") {
          const canvas = document.createElement("canvas");
          canvas.width = EXPORT_SIZE;
          canvas.height = EXPORT_SIZE;
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Canvas 2D unavailable");
          paintCanvas(ctx, prims, EXPORT_SIZE, paper);
          canvas.toBlob((blob) => {
            if (blob) triggerDownload(blob, exportFileName(effect, "png"));
            setBusy(null);
          }, "image/png");
        } else {
          const svg = buildSvg(prims, EXPORT_SIZE, paper);
          triggerDownload(new Blob([svg], { type: "image/svg+xml" }), exportFileName(effect, "svg"));
          setBusy(null);
        }
      } catch {
        setBusy(null);
      }
    }, 40);
  };

  return (
    <div className="download-actions">
      <button className="btn primary" onClick={() => run("png")} disabled={!ready || busy !== null}><Download size={16}/>{busy === "png" ? "Rendering…" : "Download PNG"}</button>
      {def.svg && <button className="btn secondary" onClick={() => run("svg")} disabled={!ready || busy !== null}><FileCode2 size={16}/>{busy === "svg" ? "Rendering…" : "SVG"}</button>}
    </div>
  );
}
