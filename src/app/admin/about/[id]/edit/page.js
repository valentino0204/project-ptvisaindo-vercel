"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DEFAULT_SITE_DATA,
  loadSiteData,
  saveSiteData,
} from "@/data/siteStore";
import { uploadAdminMedia } from "@/lib/uploadMedia";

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

function getInitialAboutSettings() {
  const data = loadSiteData();
  const settings = {
    ...DEFAULT_SITE_DATA.settings,
    ...(data?.settings || {}),
  };
  return {
    title: settings.about_header_title || "",
    description: settings.about_header_description || "",
    image: settings.about_image || "",
  };
}

function AboutEditForm({ initialValues }) {
  const router = useRouter();
  const [title, setTitle] = useState(initialValues.title);
  const [description, setDescription] = useState(initialValues.description);
  const [currentImg, setCurrentImg] = useState(initialValues.image);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const result = await uploadAdminMedia(file, {
        maxImageBytes: 8 * 1024 * 1024,
        maxImageWidth: 1280,
        imageQuality: 0.78,
      });
      setCurrentImg(result.url);
      emitFlash(
        "success",
        result.compressed
          ? "Gambar berhasil dikompresi dan siap disimpan."
          : "Gambar berhasil dimuat."
      );
    } catch (err) {
      emitFlash("error", err?.message || "Gagal memproses gambar.");
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  }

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
          about_image: currentImg,
        },
      };

      const ok = saveSiteData(updated);
      if (ok) {
        emitFlash("success", "Konten Tentang Kami berhasil diperbarui.");
        router.push("/admin/about");
      }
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

          <div className="mb-3">
            <label className="form-label d-block">Gambar Saat Ini</label>
            {currentImg ? (
              <img
                src={currentImg}
                alt="Tentang Kami"
                className="img-thumbnail mb-2"
                style={{ width: 160, height: 105, objectFit: "cover" }}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/images/tongkang-1.jpg";
                }}
              />
            ) : (
              <p className="text-muted small mb-2">Belum ada gambar.</p>
            )}

            <label htmlFor="image" className="form-label d-block">
              Ganti Gambar (Opsional — JPG, JPEG, PNG, WEBP, otomatis dikompresi)
            </label>
            <input
              type="file"
              id="image"
              accept=".jpg,.jpeg,.png,.webp,image/*"
              className="form-control"
              disabled={isUploading || isSaving}
              onChange={handleFileChange}
            />
            {isUploading && (
              <div className="form-text text-primary">
                Memproses dan mengompresi gambar...
              </div>
            )}
          </div>

          <div className="d-flex gap-2">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isUploading || isSaving}
            >
              <i className="bi bi-check-lg" />{" "}
              {isSaving ? "Menyimpan..." : "Perbarui Tentang Kami"}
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

export default function AdminAboutEditPage() {
  const [snapshot, setSnapshot] = useState(() => ({
    version: 0,
    values: { title: "", description: "", image: "" },
  }));

  useEffect(() => {
    const syncFromStore = () => {
      setSnapshot((prev) => ({
        version: prev.version + 1,
        values: getInitialAboutSettings(),
      }));
    };

    const timer = window.setTimeout(syncFromStore, 0);
    window.addEventListener("ptvisaindo:data-updated", syncFromStore);
    window.addEventListener("storage", syncFromStore);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("ptvisaindo:data-updated", syncFromStore);
      window.removeEventListener("storage", syncFromStore);
    };
  }, []);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">Edit Konten Tentang Kami</h3>
          <p className="text-muted mb-0">
            Perbarui header dan gambar halaman Tentang Kami PT Visa Indo
          </p>
        </div>
        <Link href="/admin/about" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left" /> Kembali
        </Link>
      </div>

      <AboutEditForm
        key={snapshot.version}
        initialValues={snapshot.values}
      />
    </div>
  );
}