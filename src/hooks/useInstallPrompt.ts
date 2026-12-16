"use client";

import { useSyncExternalStore } from "react";

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

declare global {
  interface Window {
    __pwaInstall?: { prompt: BeforeInstallPromptEvent | null; installed?: boolean };
  }
}

export type InstallState =
  | { status: "unavailable" }
  | { status: "can-install"; promptInstall: () => Promise<void> }
  | { status: "ios" }
  | { status: "installed" };

function isIos(): boolean {
  const ua = navigator.userAgent;
  const iDevice = /iphone|ipad|ipod/i.test(ua);
  const touchMac =
    navigator.platform === "MacIntel" && (navigator.maxTouchPoints ?? 0) > 1;
  return iDevice || touchMac;
}

function inStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

// The early script in layout.tsx captures prompts before hydration. Both the
// header and footer observe the same prompt, which can only be used once.
function subscribe(callback: () => void) {
  const display = window.matchMedia("(display-mode: standalone)");
  display.addEventListener("change", callback);
  window.addEventListener("pwa-install-available", callback);
  window.addEventListener("pwa-installed", callback);
  return () => {
    display.removeEventListener("change", callback);
    window.removeEventListener("pwa-install-available", callback);
    window.removeEventListener("pwa-installed", callback);
  };
}

function status(): InstallState["status"] {
  if (window.__pwaInstall?.installed || inStandalone()) return "installed";
  if (window.__pwaInstall?.prompt) return "can-install";
  return isIos() ? "ios" : "unavailable";
}

async function promptInstall() {
  const deferred = window.__pwaInstall?.prompt;
  if (!deferred) return;
  window.__pwaInstall = { prompt: null };
  window.dispatchEvent(new CustomEvent("pwa-install-available"));
  await deferred.prompt();
  await deferred.userChoice;
}

export function useInstallPrompt(): InstallState {
  const state = useSyncExternalStore(subscribe, status, () => "unavailable" as const);
  return state === "can-install" ? { status: state, promptInstall } : { status: state };
}
