"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import InstallButton from "@/components/pwa/InstallButton";

export function Brand() {
  return <a className="brand" href="#home"><img src="/mark.svg" width="30" height="30" alt="" />Portraitify</a>;
}

export default function Header({ studio }: { studio: boolean }) {
  const [light, setLight] = useState(false);
  useEffect(() => { setLight(document.documentElement.dataset.theme === "light"); }, []);
  const toggle = () => {
    const next = light ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", light ? "#111113" : "#F8F7FA");
    setLight(!light);
    try { localStorage.setItem("portraitify-theme", next); } catch { /* Storage can be disabled. */ }
  };
  return <header className="masthead">
    <div className="shell mast-inner">
      <Brand />
      <nav aria-label="Main navigation" className="main-nav">
        <a className={!studio ? "nav-current" : ""} href="#home">Overview</a>
        <a href="#effects">Effect library</a>
        <a className={studio ? "nav-current" : ""} href="#studio">Studio</a>
      </nav>
      <div className="head-actions">
        <button className="theme-switch" type="button" role="switch" aria-checked={light} aria-label="Light theme" onClick={toggle}>
          <Moon size={15}/><Sun size={15}/>
        </button>
        <InstallButton />
      </div>
    </div>
  </header>;
}
