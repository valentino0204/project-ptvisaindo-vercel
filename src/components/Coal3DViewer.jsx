"use client";

import Script from "next/script";

export default function Coal3DViewer({ modelUrl, alt = "Model 3D Batu Bara" }) {
  if (!modelUrl) return null;

  return (
    <>
      <Script
        type="module"
        src="https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js"
        strategy="afterInteractive"
      />
      <div
        className="rounded-3 overflow-hidden border bg-dark"
        style={{ width: "100%", height: 340 }}
      >
        <model-viewer
          src={modelUrl}
          alt={alt}
          auto-rotate
          camera-controls
          shadow-intensity="1"
          exposure="1.1"
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    </>
  );
}