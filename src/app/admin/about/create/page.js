"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DEFAULT_SITE_DATA,
  loadSiteData,
  saveSiteData,
} from "@/data/siteStore";

function emitFlash(type, message) {
  window.dispatchEvent(
    new CustomEvent(
      type === "error"
        ? "ptvisaindo:flash-error"
        : "ptvisaindo:flash-success",
      { detail: message }
    )
  );
}

function getAboutCreateSnapshot() {
  const data = loadSiteData();
  const settings = {
    ...DEFAULT_SITE_DATA.settings,
    ...(data?.settings || {}),
  };
  return {
    title: settings.about_header_title || "",
    description: settings.about_header_description || "",
  };
}

function AboutCreateForm({ initialValues }) {
  const router = useRouter();
  const [title, setTitle] = useState(initialValues.title);
  const [description, setDescription] = useState(initialValues.description);
  const [isSaving, setIsSaving] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      emitFlash("error", "Judul utama wajib diisi.");
      return;
    }

    setIsSaving(true);
    try {
      const current = loadSiteData();
      const updated = {
        ...current,
        settings: {
          ...DEFAULT_SITE_DATA.settings,
          ...(current?.settings || {}),
          about_header_title: trimmedTitle,
          about_header_description: description.trim(),
        },
      };

      const ok = saveSiteData(updated);
      if (!ok) {
        emitFlash(
          "error",
          "Gagal menyimpan konten Tentang Kami. Kemungkinan kuota localStorage browser penuh."
        );
        return;
      }

      emitFlash("success", "Konten Tentang Kami berhasil disimpan.");
      router.refresh();
      router.push("/admin/about");
    } finally {
      setIsSaving(false);
    }
  }

  return (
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
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSaving}
            >
              <i className="bi bi-check-lg" />{" "}
              {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
            <Link href="/admin/about" className="btn btn-secondary">
              Batal
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminAboutCreatePage() {
  const [snapshot, setSnapshot] = useState(() => ({
    version: 0,
    values: getAboutCreateSnapshot(),
  }));

  useEffect(() => {
    const syncFromStore = () => {
      setSnapshot((prev) => ({
        version: prev.version + 1,
        values: getAboutCreateSnapshot(),
      }));
    };

    window.addEventListener("ptvisaindo:data-updated", syncFromStore);
    window.addEventListener("storage", syncFromStore);

    return () => {
      window.removeEventListener("ptvisaindo:data-updated", syncFromStore);
      window.removeEventListener("storage", syncFromStore);
    };
  }, []);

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

      <AboutCreateForm
        key={snapshot.version}
        initialValues={snapshot.values}
      />
    </div>
  );
}