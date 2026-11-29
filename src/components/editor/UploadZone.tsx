"use client";
import { ImagePlus } from "lucide-react";
import { useState } from "react";
import { useDropzone } from "react-dropzone";
import { usePortraitify } from "@/lib/store";

export default function UploadZone() {
  const { openCrop, ownPhoto, fileName } = usePortraitify();
  const [error, setError] = useState("");
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "image/jpeg": [], "image/png": [], "image/webp": [], "image/avif": [] },
    maxSize: 20 * 1024 * 1024, multiple: false,
    onDrop: ([file], rejected) => {
      if (file) { setError(""); openCrop(URL.createObjectURL(file), file.name); }
      else if (rejected.length) setError("Choose one JPG, PNG, WebP, or AVIF image under 20 MB.");
    },
  });
  return <><div {...getRootProps({ role: "button", "aria-label": "Choose a source photo" })} className={`upload-zone ${isDragActive ? "dragging" : ""}`}>
    <input {...getInputProps()} aria-label="Upload a photo"/>
    <ImagePlus size={22}/><div><strong>{isDragActive ? "Drop your photo here" : ownPhoto ? "Replace photo" : "Choose a photo"}</strong>
    <small>{ownPhoto ? fileName : "or drop an image here · up to 20 MB"}</small></div>
  </div>{error && <p role="alert" className="input-error">{error}</p>}</>;
}
