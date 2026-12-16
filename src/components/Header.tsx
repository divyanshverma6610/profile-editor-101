"use client";

import Image from "next/image";

import { Moon, Sun } from "lucide-react";
import InstallButton from "./pwa/InstallButton";
import StaggeredMenu from "./StaggeredMenu";

function toggle() {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", next === "light" ? "#edf5ff" : "#08132a");
  try {
    localStorage.setItem("portraitify-theme", next);
  } catch {
    /* Storage can be disabled. */
  }
}

export default function Header({ onAbout }: { onAbout: () => void }) {
  return (
    <header className="masthead">
      <div className="shell mast-inner">
        <a className="brand" href="#home">
          <Image unoptimized src="/mark.svg" width="38" height="38" alt="" />
          Portraitify
        </a>
        <div className="head-actions">
          <InstallButton />
          <button className="theme-switch" type="button" aria-label="Switch color theme" onClick={toggle}>
            <Moon size={20} />
            <Sun size={21} />
          </button>
          <StaggeredMenu onAbout={onAbout} />
        </div>
      </div>
    </header>
  );
}
