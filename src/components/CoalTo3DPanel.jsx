"use client";

import { useState } from "react";
import Coal3DViewer from "@/components/Coal3DViewer";

export default function CoalTo3DPanel() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [modelUrl, setModelUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  function handleFileChange(e) {
    const selected = e.target.files?.[0];
    setErrorMsg("");
    setInfoMsg("");
    setModelUrl("");

    if (!selected) {
      setFile(null);
      setPreview("");
      return;
    }

    if (!selected.type.startsWith("image/")) {
      setErrorMsg("Mohon pilih file gambar (JPG, PNG, atau WEBP).");
      return;
    }

    if (selected.size > 5 * 1024 * 1024) {
      setErrorMsg("Ukuran gambar maksimal 5 MB.");
      return;
    }

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  }

  async function handleGenerate(e) {
    e.preventDefault();
    if (!file) {
      setErrorMsg("Pilih foto batu bara terlebih dahulu.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setInfoMsg("");
    setModelUrl("");

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/coal-to-3d", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Gagal memproses foto menjadi 3D.");
        return;
      }

      if (data.demo) {
        setInfoMsg(
          data.message ||
            "Endpoint berjalan baik. Tambahkan API key Image-to-3D untuk menghasilkan file .glb."
        );
        return;
      }

      if (data.modelUrl) {
        setModelUrl(data.modelUrl);
        setInfoMsg("Model 3D batu bara berhasil dibuat! Silakan putar atau zoom.");
      } else {
        setErrorMsg("Server tidak mengembalikan URL model 3D (.glb).");
      }
    } catch (err) {
      setErrorMsg(err?.message || "Koneksi ke server gagal.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-3">
      <form onSubmit={handleGenerate}>
        <label className="form-label fw-semibold small mb-1">
          Unggah Foto Batu Bara
        </label>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="form-control form-control-sm mb-3"
          onChange={handleFileChange}
        />

        {preview && !modelUrl && (
          <div className="mb-3 text-center">
            <img
              src={preview}
              alt="Preview Foto Batu Bara"
              className="rounded-3 border"
              style={{ maxHeight: 200, width: "100%", objectFit: "cover" }}
            />
          </div>
        )}

        <button
          type="submit"
          className="btn btn-warning btn-sm w-100 fw-semibold mb-3"
          disabled={loading || !file}
        >
          {loading ? "Memproses Foto ke 3D..." : "Ubah Foto ke 3D"}
        </button>
      </form>

      {errorMsg && <div className="alert alert-danger small py-2">{errorMsg}</div>}
      {infoMsg && <div className="alert alert-info small py-2">{infoMsg}</div>}

      {modelUrl && (
        <div className="mt-2">
          <Coal3DViewer modelUrl={modelUrl} alt="Hasil 3D Batu Bara" />
          <a
            href={modelUrl}
            target="_blank"
            rel="noopener noreferrer"
            download
            className="btn btn-outline-secondary btn-sm w-100 mt-2"
          >
            Download Model (.glb)
          </a>
        </div>
      )}
    </div>
  );
}