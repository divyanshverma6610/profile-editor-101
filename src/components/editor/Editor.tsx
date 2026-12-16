"use client";

import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import Horizon from "../Horizon";
import ControlPanel from "./ControlPanel";
import CropModal from "./CropModal";
import PreviewCanvas from "./PreviewCanvas";
import { loadImage, luminanceCover, sourceStore } from "@/lib/imageUtils";
import { usePortraitify } from "@/lib/store";

export default function Editor() {
  const demo = usePortraitify((s) => s.demoPhoto);
  const ownPhoto = usePortraitify((s) => s.ownPhoto);
  useEffect(() => {
    const state = usePortraitify.getState();
    if (ownPhoto || (state.imageStatus === "ready" && state.fileName === demo)) return;
    let current = true;
    state.beginImage();
    loadImage(`/portraits/${demo}.webp`)
      .then((img) => {
        if (!current || usePortraitify.getState().ownPhoto) return;
        sourceStore.current = luminanceCover(img);
        state.commitImage(demo, false);
      })
      .catch(() => {
        if (current && !usePortraitify.getState().ownPhoto) state.failImage();
      });
    return () => {
      current = false;
    };
  }, [demo, ownPhoto]);

  return (
    <main className="shell editor" id="studio">
      <div className="editor-title">
        <h1>Portrait studio</h1>
        <a className="back" href="#effects">
          <ArrowLeft size={16} />
          Effect library
        </a>
      </div>
      <div className="studio-grid">
        <section className="preview-area" aria-label="Live preview">
          <Horizon />
          <PreviewCanvas />
        </section>
        <aside className="control-panel" aria-label="Portrait controls">
          <ControlPanel />
        </aside>
      </div>
      <CropModal />
    </main>
  );
}
