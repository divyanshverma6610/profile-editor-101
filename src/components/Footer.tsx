import { ArrowRight, ArrowUp, ArrowUpRight } from "lucide-react";
import { PROJECT_URL } from "@/lib/links";
import InstallButton from "./pwa/InstallButton";

export default function Footer({ studio, onAbout }: { studio: boolean; onAbout: () => void }) {
  return (
    <footer className="page-footer">
      <div className="footer-inner">
        <div className="footer-top">
          <div>
            <h2>
              Start with
              <br />a portrait.
            </h2>
            <div className="footer-actions">
              <a href="#studio">
                {studio ? "Back to studio" : "Open studio"} <ArrowRight size={18} />
              </a>
              <a href="#effects">
                Explore effects <ArrowUpRight size={18} />
              </a>
            </div>
          </div>
          <nav aria-label="More from Portraitify">
            <button type="button" onClick={onAbout}>
              About
            </button>
            <a href={PROJECT_URL} rel="noreferrer" target="_blank">
              GitHub
            </a>
            <InstallButton />
          </nav>
        </div>
        <svg viewBox="0 0 1000 224" role="img" aria-label="DVYNX" className="footer-type">
          <text x="-14" y="218" textLength="1009" lengthAdjust="spacingAndGlyphs">
            DVYNX
          </text>
        </svg>
        <div className="footer-base">
          <span>© {new Date().getFullYear()} Portraitify</span>
          <a href="https://github.com/divyanshverma6610" rel="noreferrer" target="_blank">
            Built by Divyansh Verma
          </a>
          <a href={studio ? "#studio" : "#home"}>
            Back to top <ArrowUp size={15} />
          </a>
        </div>
      </div>
    </footer>
  );
}
