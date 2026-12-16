"use client";

import { useEffect, useRef, type ButtonHTMLAttributes, type CSSProperties } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  size?: "md" | "lg";
  radius?: number;
  tint?: string;
  tintOpacity?: number;
  textColor?: string;
  lineColor?: string;
  baseColor?: string;
  intensity?: number;
  idleIntensity?: number;
  shineSize?: number;
  shineFade?: number;
  thickness?: number;
  glow?: number;
  followMouse?: boolean;
  proximity?: number;
};

export default function SpecularButton({
  size = "lg",
  radius = 18,
  tint = "#ffffff",
  tintOpacity = 0.04,
  textColor = "#f5f5f5",
  lineColor = "#ffffff",
  baseColor = "#525252",
  intensity = 1,
  idleIntensity = 0.35,
  shineSize = 10,
  shineFade = 34,
  thickness = 1.2,
  glow = 1,
  followMouse = true,
  proximity = 250,
  className = "",
  style,
  children,
  ...props
}: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const button = ref.current;
    if (
      !button ||
      !followMouse ||
      !matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches
    )
      return;
    let frame = 0;
    const track = ({ clientX, clientY }: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const { left, top, width, height } = button.getBoundingClientRect();
        const x = clientX - left,
          y = clientY - top;
        const distance = Math.hypot(Math.max(-x, x - width, 0), Math.max(-y, y - height, 0));
        const power = Math.max(0, 1 - distance / Math.max(1, proximity));
        button.style.setProperty("--lit", String(idleIntensity + (intensity - idleIntensity) * power));
        if (power) {
          button.style.setProperty("--x", x + "px");
          button.style.setProperty("--y", y + "px");
        }
      });
    };
    window.addEventListener("pointermove", track);
    return () => {
      window.removeEventListener("pointermove", track);
      cancelAnimationFrame(frame);
    };
  }, [followMouse, intensity, idleIntensity, proximity]);
  return (
    <button
      type="button"
      {...props}
      ref={ref}
      className={`specular specular-${size} ${className}`}
      style={
        {
          "--base": baseColor,
          "--edge": lineColor,
          "--lit": idleIntensity,
          "--tint": `color-mix(in srgb, ${tint} ${tintOpacity * 100}%, transparent)`,
          "--hotspot": shineSize + "px",
          "--fade": shineSize + shineFade + "px",
          "--thickness": thickness + "px",
          "--glow": glow,
          color: textColor,
          borderRadius: radius,
          ...style,
        } as CSSProperties
      }
    >
      {children}
    </button>
  );
}
