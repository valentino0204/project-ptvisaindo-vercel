"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";

export default function Coal3DSection() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [status, setStatus] = useState("idle"); // idle | processing | success | error
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [modelUrl, setModelUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const pollRef = useRef(null);
  const viewerRef = useRef(null);

  // Bersihkan interval polling saat komponen di-unmount
  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  // Bersihkan URL preview lama agar tidak terjadi memory leak
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  // Terapkan material gelap & kilau mineral khas batu bara untuk sampel demo
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || !modelUrl) return;

    const applyCoalMaterial = () => {
      const model = viewer.model;
      if (!model || !model.materials) return;

      model.materials.forEach((mat) => {
        mat.pbrMetallicRoughness.setBaseColorFactor([0.045, 0.048, 0.055, 1.0]);
        mat.pbrMetallicRoughness.setMetallicFactor(0.35);
        mat.pbrMetallicRoughness.setRoughnessFactor(0.38);
      });
    };

    viewer.addEventListener("load", applyCoalMaterial);
    if (viewer.loaded) applyCoalMaterial();

    return () => viewer.removeEventListener("load", applyCoalMaterial);
  }, [modelUrl]);

  function handleFileChange(e) {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (!selected.type.startsWith("image/")) {
      setErrorMsg("Pilih file gambar (JPG, PNG, atau WEBP).");
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setErrorMsg("Ukuran foto maksimal 5 MB.");
      return;
    }

    setErrorMsg("");
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setModelUrl("");
    setStatus("idle");
    setProgress(0);
    setStatusText("");
  }

  async function handleConvert() {
    if (!file) {
      setErrorMsg("Unggah foto batu bara terlebih dahulu.");
      return;
    }

    if (pollRef.current) clearInterval(pollRef.current);

    setStatus("processing");
    setProgress(5);
    setStatusText("Mengunggah foto ke server demo...");
    setErrorMsg("");
    setModelUrl("");

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/coal-to-3d", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();

      if (!res.ok || !json.taskId) {
        setStatus("error");
        setErrorMsg(json.error || "Gagal memulai konversi 3D.");
        return;
      }

      const taskId = json.taskId;
      setProgress(15);
      setStatusText("Menyiapkan model 3D sampel dari foto Anda...");

      pollRef.current = setInterval(async () => {
        try {
          const checkRes = await fetch(`/api/coal-to-3d?taskId=${taskId}`);
          const checkJson = await checkRes.json();

          if (!checkRes.ok) {
            clearInterval(pollRef.current);
            setStatus("error");
            setErrorMsg(checkJson.error || "Gagal memantau status task.");
            return;
          }

          if (typeof checkJson.progress === "number") {
            setProgress(Math.max(15, checkJson.progress));
          }

          if (checkJson.status === "success" && checkJson.modelUrl) {
            clearInterval(pollRef.current);
            setProgress(100);
            setModelUrl(checkJson.modelUrl);
            setStatus("success");
            setStatusText("Model 3D demo berhasil dimuat!");
          } else if (checkJson.status === "failed") {
            clearInterval(pollRef.current);
            setStatus("error");
            setErrorMsg("Proses 3D gagal. Coba gunakan foto yang lebih jelas.");
          }
        } catch (err) {
          clearInterval(pollRef.current);
          setStatus("error");
          setErrorMsg(err?.message || "Koneksi terputus saat memantau proses.");
        }
      }, 2500);
    } catch (err) {
      setStatus("error");
      setErrorMsg(err?.message || "Gagal menghubungi server.");
    }
  }

  return (
    <>
      <Script
        type="module"
        src="https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js"
        crossOrigin="anonymous"
        strategy="afterInteractive"
      />

      <section
        id="coal-3d"
        className="section-padding"
        style={{ backgroundColor: "#0a1423", color: "#fff" }}
      >
        <div className="container">
          <div className="text-center mb-4">
            <span
              className="eyebrow"
              style={{ color: "#fbbf24", letterSpacing: 1.5 }}
            >
              AI Coal 3D Converter
            </span>
            <h2 className="section-title text-white mb-1">
              Konversi Foto Batu Bara ke 3D
            </h2>
            <p className="mb-0 text-white-50">
              Unggah foto sampel batu bara untuk menampilkan pratinjau model 3D (.glb) interaktif.
            </p>
          </div>

          <div className="row g-4">
            <div className="col-lg-4">
              <div
                className="p-4 rounded-4 h-100"
                style={{ backgroundColor: "#111c2d", border: "1px solid #1e293b" }}
              >
                <h5 className="fw-semibold mb-3 text-warning">
                  1. Unggah Foto Batu Bara
                </h5>
                <input
                  id="coal-photo"
                  name="coal-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="form-control mb-3"
                  onChange={handleFileChange}
                />

                {preview ? (
                  <div className="mb-3 text-center">
                    <img
                      src={preview}
                      alt="Preview Batu Bara"
                      className="rounded-3 border border-secondary"
                      style={{ width: "100%", height: 220, objectFit: "cover" }}
                    />
                    <div className="small text-white-50 mt-2">{file?.name}</div>
                  </div>
                ) : (
                  <div
                    className="rounded-3 d-flex flex-column align-items-center justify-content-center text-center p-4 mb-3"
                    style={{
                      height: 220,
                      border: "2px dashed #334155",
                      color: "#94a3b8",
                    }}
                  >
                    <i className="bi bi-image fs-1 mb-2" />
                    <span className="small">Pilih foto batu bara (JPG / PNG / WEBP)</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleConvert}
                  disabled={!file || status === "processing"}
                  className="btn btn-warning w-100 fw-semibold mb-3"
                >
                  {status === "processing"
                    ? "Memproses..."
                    : "Konversi Foto ke 3D"}
                </button>

                {status === "processing" && (
                  <div>
                    <div className="progress mb-2" style={{ height: 8 }}>
                      <div
                        className="progress-bar bg-warning"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <div className="small text-white-50">
                      {statusText} ({progress}%)
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <div className="alert alert-danger small py-2 mb-0">{errorMsg}</div>
                )}
              </div>
            </div>

            <div className="col-lg-8">
              <div
                className="p-4 rounded-4 h-100 d-flex flex-column"
                style={{ backgroundColor: "#111c2d", border: "1px solid #1e293b" }}
              >
                <h5 className="fw-semibold mb-3 text-warning">
                  2. Hasil Model 3D Interaktif (360°)
                </h5>

                <div
                  className="rounded-3 overflow-hidden border border-secondary flex-grow-1 d-flex align-items-center justify-content-center"
                  style={{ width: "100%", minHeight: 380, backgroundColor: "#070e18" }}
                >
                  {modelUrl ? (
                    <model-viewer
                      ref={viewerRef}
                      src={modelUrl}
                      alt="Model 3D Batu Bara"
                      auto-rotate
                      auto-rotate-delay="0"
                      rotation-per-second="20deg"
                      camera-controls
                      shadow-intensity="2.5"
                      shadow-softness="0.7"
                      exposure="0.9"
                      tone-mapping="aces"
                      environment-image="neutral"
                      camera-orbit="35deg 70deg 105%"
                      min-camera-orbit="auto auto 60%"
                      max-camera-orbit="auto auto 180%"
                      style={{
                        width: "100%",
                        height: "420px",
                        background:
                          "radial-gradient(circle at center, #243652 0%, #060b14 75%)",
                      }}
                    />
                  ) : (
                    <div className="text-center text-white-50 p-4">
                      <i className="bi bi-box fs-1 d-block mb-2" />
                      <span className="small">
                        {status === "processing"
                          ? "Sedang menyiapkan objek 3D dari foto Anda..."
                          : "Unggah foto dan klik Konversi Foto ke 3D untuk melihat hasil."}
                      </span>
                    </div>
                  )}
                </div>

                {modelUrl && (
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
                    <div className="small text-white-50">
                      Drag untuk memutar 360° · Scroll untuk Zoom{" "}
                      <span className="badge bg-secondary ms-1">Mode Demo</span>
                    </div>
                    <a
                      href={modelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      className="btn btn-warning fw-semibold"
                    >
                      <i className="bi bi-download me-2" /> Unduh Model 3D (.glb)
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}