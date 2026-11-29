"use client";

import { ChevronDown } from "lucide-react";
import { COLLECTION } from "@/lib/collection";
import { effectById, type EffectId } from "@/lib/effects";
import { usePortraitify } from "@/lib/store";

export default function EffectTabs() {
  const effect = usePortraitify((s) => s.effect);
  const setEffect = usePortraitify((s) => s.setEffect);
  return <div className="select-wrap"><select id="effect" value={effect} onChange={(e) => setEffect(e.target.value as EffectId)}>
    {COLLECTION.map(({id}) => <option key={id} value={id}>{effectById(id).label}</option>)}
  </select><ChevronDown size={16}/></div>;
}
