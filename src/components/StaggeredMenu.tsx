"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ArrowUpRight, Plus, X } from "lucide-react";
import { PROJECT_URL } from "@/lib/links";

// Adapted from React Bits' StaggeredMenu. A native modal handles focus trapping,
// escape and returning keyboard focus to the original trigger.
const items = [
  { label: "Home", link: "#home" },
  { label: "Effects", link: "#effects" },
  { label: "Studio", link: "#studio" },
  { label: "About", link: "#about" },
];

export default function StaggeredMenu({ onAbout }: { onAbout: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const animation = useRef<gsap.core.Timeline | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const element = dialog.current!;
    return () => {
      animation.current?.kill();
      element.close();
    };
  }, []);

  function show() {
    const element = dialog.current!;
    element.showModal();
    setOpen(true);
    const select = gsap.utils.selector(element);
    const timeline = gsap.timeline();
    animation.current = timeline;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timeline
      .from(select(".sm-prelayer"), { xPercent: 100, duration: 0.5, ease: "power4.out", stagger: 0.07 })
      .from(select(".sm-panel"), { xPercent: 100, duration: 0.65, ease: "power4.out" }, 0.15)
      .from(
        select(".sm-panel-itemLabel"),
        { yPercent: 140, rotation: 10, duration: 0.75, stagger: 0.09, ease: "power4.out" },
        0.24,
      )
      .from(select(".sm-number"), { opacity: 0, duration: 0.48, stagger: 0.08 }, 0.35)
      .from(select(".sm-socials-link"), { y: 25, opacity: 0, duration: 0.48 }, 0.55)
      .from(select(".sm-toggle svg"), { rotation: -135, duration: 0.55 }, 0.12)
      .from(select(".sm-toggle span"), { yPercent: 105, duration: 0.35 }, 0.22);
  }

  function close(after?: () => void) {
    const element = dialog.current!;
    if (element.dataset.closing) return;
    element.dataset.closing = "true";
    animation.current?.kill();
    const finish = () => {
      element.close();
      delete element.dataset.closing;
      setOpen(false);
      gsap.set(
        element.querySelectorAll(
          ".sm-prelayer, .sm-panel, .sm-panel-itemLabel, .sm-number, .sm-socials-link, .sm-toggle *",
        ),
        { clearProps: "all" },
      );
      after?.();
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
    animation.current = gsap
      .timeline({ onComplete: finish })
      .to(element.querySelectorAll(".sm-prelayer, .sm-panel"), {
        xPercent: 105,
        duration: 0.29,
        ease: "power3.in",
      });
  }

  return (
    <>
      <button
        type="button"
        className="sm-toggle"
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls="staggered-menu-panel"
        onClick={show}
      >
        Menu <Plus size={21} />
      </button>
      <dialog
        ref={dialog}
        id="staggered-menu-panel"
        aria-label="Main navigation"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="sm-prelayer" />
        <div className="sm-prelayer" />
        <nav className="sm-panel">
          <button type="button" className="sm-toggle" aria-label="Close menu" onClick={() => close()}>
            <span>Close</span>
            <X size={22} />
          </button>
          <ul>
            {items.map(({ label, link }, i) => (
              <li key={link}>
                <a
                  className="sm-panel-item"
                  href={link}
                  onClick={(e) => {
                    e.preventDefault();
                    close(
                      link === "#about"
                        ? onAbout
                        : () => {
                            window.location.hash = link;
                          },
                    );
                  }}
                >
                  <span className="sm-panel-itemLabel">{label}</span>
                  <small className="sm-number">0{i + 1}</small>
                </a>
              </li>
            ))}
          </ul>
          <a
            className="sm-socials-link"
            href={PROJECT_URL}
            target="_blank"
            rel="noreferrer"
            onClick={() => close()}
          >
            GitHub <ArrowUpRight size={20} />
          </a>
        </nav>
      </dialog>
    </>
  );
}
