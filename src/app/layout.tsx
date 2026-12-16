import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { GeistMono } from "geist/font/mono";
import "@fontsource-variable/dm-sans/standard.css";
import "@fontsource-variable/rubik";
import ServiceWorkerRegister from "@/components/pwa/ServiceWorkerRegister";
import "./globals.css";

const earlySetup = `(function () {
  try {
    if (localStorage.getItem("portraitify-theme") === "dark") {
      document.documentElement.dataset.theme = "dark";
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#08132a");
    }
  } catch {}
  window.__pwaInstall = { prompt: null };
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    window.__pwaInstall.prompt = e;
    window.dispatchEvent(new CustomEvent("pwa-install-available"));
  });
  window.addEventListener("appinstalled", function () {
    window.__pwaInstall = { prompt: null, installed: true };
    window.dispatchEvent(new CustomEvent("pwa-installed"));
  });
})();`;

const description =
  "Turn your photos into generative prints with 14 effects, custom ink and paper colors, and local PNG or SVG export.";
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ??
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"),
  ),
  applicationName: "Portraitify",
  title: "Portraitify — Generative Portrait Studio",
  description,
  manifest: "/manifest.json",
  category: "graphics",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Portraitify" },
  icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
  openGraph: {
    type: "website",
    siteName: "Portraitify",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", images: ["/og-image.png"] },
  other: { "mobile-web-app-capable": "yes" },
};

export const viewport: Viewport = {
  themeColor: "#edf5ff",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={GeistMono.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: earlySetup }} />
      </head>
      <body className="antialiased">
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
