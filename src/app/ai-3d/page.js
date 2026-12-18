"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";

const MODEL_VIEWER_SRC =
  "https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js";
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export default function Coal3DConverterPage() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [status, setStatus] = useState("idle"); // idle | processing | success | error
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [modelUrl, setModelUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const pollRef = useRef(null);

  const stopPolling = () => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopPolling();
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function handleFileChange(e) {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (!selected.type.startsWith("image/")) {
      setErrorMsg("Pilih file gambar (JPG, PNG, atau WEBP).");
      return;
    }

    if (selected.size > MAX_FILE_SIZE_BYTES) {
      setErrorMsg("Ukuran foto maksimal 5 MB.");
      return;
    }

    stopPolling();
    if (preview) URL.revokeObjectURL(preview);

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

    stopPolling();
    setStatus("processing");
    setProgress(5);
    setStatusText("Mengunggah foto ke server AI...");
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

      const { taskId } = json;
      setProgress(15);
      setStatusText("AI sedang membentuk model 3D dari foto Anda...");

      pollRef.current = setInterval(async () => {
        try {
          const checkRes = await fetch(`/api/coal-to-3d?taskId=${taskId}`);
          const checkJson = await checkRes.json();

          if (!checkRes.ok) {
            stopPolling();
            setStatus("error");
            setErrorMsg(checkJson.error || "Gagal memantau status task.");
            return;
          }

          if (typeof checkJson.progress === "number") {
            setProgress(Math.max(15, checkJson.progress));
          }

          if (checkJson.status === "success" && checkJson.modelUrl) {
            stopPolling();
            setProgress(100);
            setModelUrl(checkJson.modelUrl);
            setStatus("success");
            setStatusText("Model 3D berhasil dibuat!");
          } else if (checkJson.status === "failed") {
            stopPolling();
            setStatus("error");
            setErrorMsg("Proses AI 3D gagal. Coba gunakan foto yang lebih jelas.");
          }
        } catch (err) {
          stopPolling();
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
        src={MODEL_VIEWER_SRC}
        crossOrigin="anonymous"
        strategy="afterInteractive"
      />

      <section
        className="section-padding"
        style={{ backgroundColor: "#0a1423", minHeight: "100vh", color: "#fff" }}
      >
        <div className="container">
          {/* Header */}
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
            <div>
              <span
                className="eyebrow"
                style={{ color: "#fbbf24", letterSpacing: 1.5 }}
              >
                AI Coal 3D Converter
              </span>
              <h1 className="section-title text-white mb-1">
                Konversi Foto Batu Bara ke 3D
              </h1>
              <p className="mb-0 text-white-50">
                Unggah foto sampel batu bara untuk menghasilkan model 3D asli (.glb).
              </p>
            </div>
            <Link href="/" className="btn btn-outline-light btn-sm">
              <i className="bi bi-arrow-left me-1" /> Kembali ke Beranda
            </Link>
          </div>

          <div className="row g-4">
            {/* Panel Upload */}
            <div className="col-lg-4">
              <div
                className="p-4 rounded-4 h-100"
                style={{ backgroundColor: "#111c2d", border: "1px solid #1e293b" }}
              >
                <h5 className="fw-semibold mb-3 text-warning">
                  1. Unggah Foto Batu Bara
                </h5>

                <input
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
                    <span className="small">
                      Pilih foto batu bara (JPG / PNG / WEBP)
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleConvert}
                  disabled={!file || status === "processing"}
                  className="btn btn-warning w-100 fw-semibold mb-3"
                >
                  {status === "processing"
                    ? "Memproses dengan AI..."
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
                  <div className="alert alert-danger small py-2 mb-0">
                    {errorMsg}
                  </div>
                )}
              </div>
            </div>

            {/* Panel 3D Viewer */}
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
                  style={{
                    width: "100%",
                    minHeight: 420,
                    backgroundColor: "#070e18",
                  }}
                >
                  {modelUrl ? (
                    <model-viewer
                      src={modelUrl}
                      alt="Model 3D Batu Bara"
                      auto-rotate
                      camera-controls
                      shadow-intensity="1.5"
                      shadow-softness="0.8"
                      exposure="1.2"
                      environment-image="neutral"
                      style={{ width: "100%", height: "420px" }}
                    />
                  ) : (
                    <div className="text-center text-white-50 p-4">
                      <i className="bi bi-box fs-1 d-block mb-2" />
                      <span className="small">
                        {status === "processing"
                          ? "Sedang membentuk objek 3D dari foto Anda..."
                          : "Unggah foto dan klik Konversi Foto ke 3D untuk melihat hasil."}
                      </span>
                    </div>
                  )}
                </div>

                {modelUrl && (
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
                    <span className="small text-white-50">
                      Drag untuk memutar 360° · Scroll untuk Zoom
                    </span>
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