"use client";

import Image from "next/image";

import { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, LockKeyhole } from "lucide-react";
import Header from "./Header";
import Horizon from "./Horizon";
import Footer from "./Footer";
import Dialog from "./Dialog";
import Editor from "./editor/Editor";
import SpecularButton from "./SpecularButton";
import { COLLECTION, FEATURED, type Family, type Study } from "@/lib/collection";
import { effectById } from "@/lib/effects";
import { usePortraitify } from "@/lib/store";

function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}
const getHash = () => window.location.hash;
const getServerHash = () => "";
const filters = ["All effects", "Linework", "Texture", "Type"] as const;

function openStudy(study: Study) {
  const state = usePortraitify.getState();
  state.setEffect(study.id);
  state.setPaper(study.paper);
  state.setInk(study.ink);
  if (!state.ownPhoto) state.setDemoPhoto(study.photo);
  window.location.hash = "studio";
}

function Hero() {
  const [index, setIndex] = useState(0);
  const study = FEATURED[index];
  const label = effectById(study.id).label;
  const change = (step: number) => setIndex((i) => (i + step + FEATURED.length) % FEATURED.length);
  return (
    <section className="hero" aria-labelledby="hero-title">
      <Horizon />
      <div className="shell hero-inner">
        <div className="hero-intro">
          <h1 id="hero-title">
            Your portrait,
            <br />
            <span>reimagined.</span>
          </h1>
          <p className="hero-copy">
            Turn a photo into a print with {COLLECTION.length} effects. Choose your ink, paper, and level of
            detail.
          </p>
          <div className="hero-actions">
            <SpecularButton baseColor="#1141ee" onClick={() => openStudy(study)}>
              Get Started <ArrowUpRight size={21} />
            </SpecularButton>
            <a className="btn secondary" href="#effects">
              Explore effects <ArrowDown size={18} />
            </a>
          </div>
          <div className="privacy-note">
            <LockKeyhole size={14} /> Your photos stay on your device
          </div>
        </div>
        <figure className="hero-proof" aria-label="Featured prints">
          <div className="hero-art">
            <Image
              unoptimized
              key={study.id}
              src={`/proofs/hero-${study.id}.webp`}
              width="1080"
              height="1080"
              loading="eager"
              alt={`A woman listening to music in headphones, printed in ${label}.`}
              fetchPriority="high"
              draggable="false"
            />
          </div>
          <figcaption className="proof-pager">
            <button type="button" aria-label="Previous featured print" onClick={() => change(-1)}>
              <ChevronLeft size={19} />
            </button>
            <span aria-live="polite" aria-atomic="true">
              <i className="print-icon" aria-hidden="true" />
              {label}
            </span>
            <button type="button" aria-label="Next featured print" onClick={() => change(1)}>
              <ChevronRight size={19} />
            </button>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

function Collection() {
  const [filter, setFilter] = useState<Family | "All effects">("All effects");
  const visible = COLLECTION.filter((study) => filter === "All effects" || study.family === filter);
  return (
    <section className="shell collection" id="effects" aria-labelledby="library-title">
      <div className="collection-top">
        <h2 id="library-title">
          Effect library<sup>{visible.length.toString().padStart(2, "0")}</sup>
        </h2>
        <div className="filters" role="group" aria-label="Filter effects">
          {filters.map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
      </div>
      <div className="effect-grid">
        {visible.map((study) => {
          const name = effectById(study.id).label;
          return (
            <button
              key={study.id}
              type="button"
              className="effect-card"
              onClick={() => openStudy(study)}
              aria-label={`Open ${name} in studio`}
            >
              <span className="card-art">
                <Image
                  unoptimized
                  alt=""
                  src={`/proofs/${study.id}.webp`}
                  width="640"
                  height="640"
                  loading="lazy"
                />
              </span>
              <span className="card-info">
                {name}
                <ArrowUpRight size={19} />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default function PrintStudio() {
  const hash = useSyncExternalStore(subscribe, getHash, getServerHash);
  const studio = hash === "#studio";
  const [about, setAbout] = useState(false);
  const openAbout = () => setAbout(true);
  useEffect(() => {
    if (hash === "#effects") document.getElementById("effects")?.scrollIntoView();
    else if (hash) window.scrollTo(0, 0);
  }, [hash]);

  return (
    <div id="home" className={studio ? "workspace" : "overview"}>
      <Header onAbout={openAbout} />
      {studio ? (
        <Editor />
      ) : (
        <main>
          <Hero />
          <Collection />
        </main>
      )}
      <Footer onAbout={openAbout} studio={studio} />
      {about && (
        <Dialog title="About Portraitify" onClose={() => setAbout(false)}>
          <p>
            Portraitify turns the light and shadow in a photo into prints made of lines, dots, ink, or type.
            All {COLLECTION.length} effects run on your device.
          </p>
          <p>
            Choose a photo, crop it to a square, then pick an effect and adjust the ink and paper. Download a
            1080 × 1080 PNG, or choose SVG for vector effects.
          </p>
          <p>Once the studio finishes caching on your first online visit, you can edit offline.</p>
        </Dialog>
      )}
    </div>
  );
}
