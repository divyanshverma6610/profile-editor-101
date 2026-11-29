"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight, Fingerprint, Grid2X2, Image as ImageIcon, LockKeyhole, Plus, SlidersHorizontal } from "lucide-react";
import Header, { Brand } from "./Header";
import Dialog from "./Dialog";
import Editor from "./editor/Editor";
import { COLLECTION, type Family, type Study } from "@/lib/collection";
import { effectById } from "@/lib/effects";
import { usePortraitify } from "@/lib/store";

function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}
const getHash = () => window.location.hash;
const getServerHash = () => "";
const filters = ["All effects", "Linework", "Texture", "Type"] as const;
const featured = COLLECTION.slice(0, 3);

function openStudy(study: Study) {
  const state = usePortraitify.getState();
  state.setEffect(study.id);
  state.setPaper(study.paper);
  if (!state.ownPhoto) state.setDemoPhoto(study.photo);
  window.location.hash = "studio";
}

function Landing() {
  const [filter, setFilter] = useState<Family | "All effects">("All effects");
  const [index, setIndex] = useState(0);
  const study = featured[index];
  const name = effectById(study.id).label;
  const visible = COLLECTION.filter((s) => filter === "All effects" || s.family === filter);
  return <main id="home" className="shell">
    <section className="hero">
      <div className="hero-intro">
        <p className="eyebrow"><span className="short-rule"/>Generative portrait studio</p>
        <h1>Your portrait,<br/><em>reimagined.</em></h1>
        <p className="hero-copy">Turn a photo into a one-of-a-kind print. Explore ten generative effects, fine-tune the details, and make it yours.</p>
        <div className="hero-actions">
          <button className="btn primary" onClick={() => openStudy(study)}><SlidersHorizontal size={17}/>Open studio</button>
          <a className="btn secondary" href="#effects"><Grid2X2 size={16}/>Explore effects</a>
        </div>
        <div className="privacy-note"><LockKeyhole size={13}/> Photos stay on your device</div>
      </div>
      <figure className="proof-board" aria-label={`Original portrait and ${name} print`}>
        <div className="proof-stage">
          <i className="reg a"/><i className="reg b"/><i className="reg c"/><i className="reg d"/>
          <figure className="art-print original-print">
            <img src={`/portraits/${study.photo}.webp`} alt="Original demonstration portrait" fetchPriority="high"/>
            <figcaption><ImageIcon size={12}/>Original</figcaption>
          </figure>
          <figure className="art-print output-print">
            <img src={`/proofs/${study.id}.webp`} alt={`The same portrait printed in ${name.toLowerCase()}`} fetchPriority="high"/>
            <figcaption><Fingerprint size={13}/>{name}<span className="print-swatch" /></figcaption>
          </figure>
        </div>
        <figcaption className="proof-toolbar">
          <span><span className="preview-dot"/><span className="proof-label">Print preview</span><span className="slash">/</span>{name}</span>
          <div className="proof-pager"><button aria-label="Previous featured print" onClick={() => setIndex((index + featured.length - 1) % featured.length)}><ChevronLeft size={17}/></button>
            <button aria-label="Next featured print" onClick={() => setIndex((index + 1) % featured.length)}><ChevronRight size={17}/></button></div>
        </figcaption>
      </figure>
    </section>
    <section className="collection" id="effects" aria-labelledby="library-title">
      <div className="collection-top">
        <div><p className="eyebrow"><span className="short-rule"/>The collection</p><h2 id="library-title">Effect library<span>.</span></h2></div>
        <div className="filters" aria-label="Filter effects">{filters.map((f) => <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}{f === "All effects" && <small>{COLLECTION.length}</small>}</button>)}</div>
      </div>
      <div className="effect-grid">{visible.map((s) => <button key={s.id} className="effect-card" onClick={() => openStudy(s)} aria-label={`Open ${effectById(s.id).label} in studio`}>
        <div className="card-art"><img alt="" src={`/proofs/${s.id}.webp`} width="560" height="560" loading="lazy"/></div>
        <div className="card-info"><div><span>{s.family}</span><h3>{effectById(s.id).label}</h3></div><Plus size={18}/></div>
      </button>)}</div>
    </section>
  </main>;
}

export default function PrintStudio() {
  const hash = useSyncExternalStore(subscribe, getHash, getServerHash);
  const studio = hash === "#studio";
  const [about, setAbout] = useState(false);
  useEffect(() => {
    if (hash === "#effects") document.getElementById("effects")?.scrollIntoView();
    else if (hash) window.scrollTo(0, 0);
  }, [hash]);
  return <>
    <Header studio={studio}/>
    {studio ? <Editor/> : <Landing/>}
    <footer className="page-footer"><div className="shell footer-inner"><Brand/><div><button onClick={() => setAbout(true)}>About</button>
      <a href="https://github.com/divyanshverma6610/profile-editor-101" rel="noreferrer" target="_blank">GitHub</a></div></div></footer>
    {about && <Dialog title="About Portraitify" onClose={() => setAbout(false)}><p>Portraitify turns the light and shadow in your photo into lines, dots, tiles, and type. Every effect runs on your device.</p>
      <p>Export a 1080 × 1080 PNG, or choose SVG for vector-compatible effects. Once the studio finishes caching on your first online visit, you can edit offline.</p></Dialog>}
  </>;
}
