"use client";

import { Check, RotateCcw } from "lucide-react";
import DownloadButton from "./DownloadButton";
import EffectTabs from "./EffectTabs";
import UploadZone from "./UploadZone";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { PAPERS, type Paper } from "@/lib/collection";
import { usePortraitify } from "@/lib/store";

const adjustments = [
  { key: "density", label: "Density", min: 20, max: 200, step: 1 },
  { key: "strokeWeight", label: "Stroke weight", min: 0.5, max: 5, step: 0.1 },
  { key: "contrast", label: "Contrast", min: 0, max: 100, step: 1 },
] as const;

export default function ControlPanel() {
  const params = usePortraitify((s) => s.params[s.effect]);
  const { setNumericParam, toggleInvert, resetParams, paper, setPaper } = usePortraitify();
  return <>
    <section><h2>Source photo</h2><UploadZone/></section>
    <section><h2><label htmlFor="effect">Print effect</label></h2><EffectTabs/>
      <div className="paper-row"><span>Paper</span><div>{(Object.keys(PAPERS) as Paper[]).map((p) =>
        <button style={{ backgroundColor: PAPERS[p] }} className="swatch" type="button" key={p} onClick={() => setPaper(p)} title={p} aria-label={p+" paper"} aria-pressed={paper === p}>{paper === p && <Check size={14}/>}</button>)}</div></div>
    </section>
    <section><div className="section-row"><h2>Adjustments</h2><button className="text-btn" type="button" onClick={resetParams}><RotateCcw size={13}/>Reset</button></div>
      {adjustments.map(({key,label,min,max,step}) => <div key={key} className="adjust-row">
        <div><span>{label}</span><output>{key === "contrast" ? params[key]+"%" : params[key]}</output></div>
        <Slider aria-label={label} value={[params[key]]} min={min} max={max} step={step} onValueChange={([v]) => setNumericParam(key,v)}/>
      </div>)}
      <div className="section-row"><span>Invert tones</span><Switch aria-label="Invert tones" checked={params.invert} onCheckedChange={toggleInvert}/></div>
    </section>
    <section><DownloadButton/></section>
  </>;
}
