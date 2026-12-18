"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DEFAULT_SITE_DATA,
  loadSiteData,
  saveSiteData,
} from "@/data/siteStore";

export default function AdminAboutCreatePage() {
  const router = useRouter();
  const initialSettings = {
    ...DEFAULT_SITE_DATA.settings,
    ...(loadSiteData().settings || {}),
  };

  const [title, setTitle] = useState(initialSettings.about_header_title || "");
  const [description, setDescription] = useState(
    initialSettings.about_header_description || ""
  );

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;

    const current = loadSiteData();
    const updated = {
      ...current,
      settings: {
        ...DEFAULT_SITE_DATA.settings,
        ...(current.settings || {}),
        about_header_title: title.trim(),
        about_header_description: description.trim(),
      },
    };

    const ok = saveSiteData(updated);
    if (ok) {
      window.dispatchEvent(
        new CustomEvent("ptvisaindo:flash-success", {
          detail: "Konten Tentang Kami berhasil disimpan.",
        })
      );
      router.push("/admin/about");
    }
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">Tambah / Ubah Header Tentang Kami</h3>
          <p className="text-muted mb-0">
            Perubahan akan langsung memperbarui bagian header di{" "}
            <code>/admin/about</code> dan <code>/tentang-kami</code>.
          </p>
        </div>
        <Link href="/admin/about" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left" /> Kembali
        </Link>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="about_header_title" className="form-label">
                Judul Utama
              </label>
              <input
                type="text"
                id="about_header_title"
                className="form-control"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="about_header_description" className="form-label">
                Deskripsi Header
              </label>
              <textarea
                id="about_header_description"
                rows={4}
                className="form-control"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary">
                <i className="bi bi-check-lg" /> Simpan Perubahan
              </button>
              <Link href="/admin/about" className="btn btn-secondary">
                Batal
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}