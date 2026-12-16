"use client";

import { Check, RotateCcw } from "lucide-react";
import DownloadButton from "./DownloadButton";
import EffectTabs from "./EffectTabs";
import UploadZone from "./UploadZone";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { INKS, PAPERS } from "@/lib/collection";
import { usePortraitify } from "@/lib/store";

const adjustments = [
  { key: "density", label: "Density", min: 20, max: 200, step: 1 },
  { key: "strokeWeight", label: "Ink weight", min: 0.5, max: 5, step: 0.1 },
  { key: "contrast", label: "Contrast", min: 0, max: 100, step: 1 },
] as const;

function Colors<T extends string>({
  label,
  colors,
  value,
  onChange,
}: {
  label: string;
  colors: Record<T, string>;
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div className="paper-row">
      <span>{label}</span>
      <div>
        {(Object.keys(colors) as T[]).map((key) => (
          <button
            type="button"
            key={key}
            title={key}
            className="swatch"
            onClick={() => onChange(key)}
            aria-pressed={key === value}
            aria-label={`${key} ${label.toLowerCase()}`}
            style={{ backgroundColor: colors[key], color: label === "Ink" ? "#fff" : "#111" }}
          >
            {key === value && <Check size={14} />}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ControlPanel() {
  const params = usePortraitify((s) => s.params[s.effect]);
  const { ownPhoto, useSample, setNumericParam, toggleInvert, resetParams, paper, setPaper, ink, setInk } =
    usePortraitify();
  return (
    <>
      <section>
        <div className="section-row source-heading">
          <h2>Source photo</h2>
          {ownPhoto && (
            <button type="button" className="text-btn" onClick={useSample}>
              Use sample
            </button>
          )}
        </div>
        <UploadZone />
      </section>
      <section>
        <h2>
          <label htmlFor="effect">Print effect</label>
        </h2>
        <EffectTabs />
        <Colors label="Ink" colors={INKS} value={ink} onChange={setInk} />
        <Colors label="Paper" colors={PAPERS} value={paper} onChange={setPaper} />
      </section>
      <section>
        <div className="section-row">
          <h2>Adjustments</h2>
          <button className="text-btn" type="button" onClick={resetParams}>
            <RotateCcw size={13} />
            Reset
          </button>
        </div>
        {adjustments.map(({ key, label, min, max, step }) => (
          <div key={key} className="adjust-row">
            <div>
              <span>{label}</span>
              <output>{key === "contrast" ? params[key] + "%" : params[key]}</output>
            </div>
            <Slider
              aria-label={label}
              value={[params[key]]}
              min={min}
              max={max}
              step={step}
              onValueChange={([v]) => setNumericParam(key, v)}
            />
          </div>
        ))}
        <div className="section-row">
          <span>Invert tones</span>
          <Switch aria-label="Invert tones" checked={params.invert} onCheckedChange={toggleInvert} />
        </div>
      </section>
      <section>
        <DownloadButton />
      </section>
    </>
  );
}
