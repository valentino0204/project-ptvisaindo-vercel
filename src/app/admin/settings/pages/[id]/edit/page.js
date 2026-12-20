"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { loadSiteData, saveSiteData } from "@/data/siteStore";
import { uploadAdminMedia } from "@/lib/uploadMedia";

const FALLBACK_BANNER = "/images/tongkang-1.jpg";

function emitFlash(type, detail) {
  window.dispatchEvent(
    new CustomEvent(
      type === "error"
        ? "ptvisaindo:flash-error"
        : "ptvisaindo:flash-success",
      { detail }
    )
  );
}

function normalizeSlug(rawSlug) {
  return String(rawSlug || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function loadCustomPageSnapshot(pageId) {
  const data = loadSiteData();
  const target = (data?.customPages || []).find(
    (p) => String(p.id) === String(pageId)
  );

  if (!target) {
    return { found: false, initialValues: null };
  }

  return {
    found: true,
    initialValues: {
      title: target.title || "",
      slug: target.slug || "",
      eyebrow: target.eyebrow || "",
      subtitle: target.subtitle || "",
      bannerImage: target.banner_image || "",
      content: target.content || "",
      isActive: target.is_active !== false,
    },
  };
}

function CustomPageEditForm({ pageId, initialValues }) {
  const router = useRouter();
  const [title, setTitle] = useState(initialValues.title);
  const [slug, setSlug] = useState(initialValues.slug);
  const [eyebrow, setEyebrow] = useState(initialValues.eyebrow);
  const [subtitle, setSubtitle] = useState(initialValues.subtitle);
  const [bannerImage, setBannerImage] = useState(initialValues.bannerImage);
  const [content, setContent] = useState(initialValues.content);
  const [isActive, setIsActive] = useState(initialValues.isActive);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  async function handleBannerFile(e) {
    const input = e.target;
    const file = input?.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const result = await uploadAdminMedia(file, {
        maxImageBytes: 8 * 1024 * 1024,
        maxImageWidth: 1600,
        imageQuality: 0.78,
      });
      if (result.kind !== "image") {
        throw new Error("Pilih file gambar (JPG, PNG, WEBP, atau GIF).");
      }
      setBannerImage(result.url);
      emitFlash(
        "success",
        result.compressed
          ? "Gambar banner berhasil dikompresi dan siap disimpan."
          : "Gambar banner berhasil dimuat."
      );
    } catch (err) {
      emitFlash("error", err?.message || "Gagal memproses gambar banner.");
    } finally {
      setIsUploading(false);
      if (input) input.value = "";
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanSlug = normalizeSlug(slug);
    const cleanContent = content.trim();
    if (!cleanTitle || !cleanSlug || !cleanContent) {
      emitFlash(
        "error",
        "Judul, Slug URL yang valid, dan Isi Konten wajib diisi."
      );
      return;
    }

    setIsSaving(true);
    try {
      const current = loadSiteData();
      const existing = Array.isArray(current.customPages)
        ? current.customPages
        : [];

      const updatedPages = existing.map((p) =>
        String(p.id) === String(pageId)
          ? {
              ...p,
              title: cleanTitle,
              slug: cleanSlug,
              eyebrow: eyebrow.trim(),
              subtitle: subtitle.trim(),
              banner_image: bannerImage,
              content,
              is_active: isActive,
            }
          : p
      );

      const ok = saveSiteData({
        ...current,
        customPages: updatedPages,
      });

      if (!ok) {
        emitFlash(
          "error",
          "Gagal menyimpan perubahan halaman. Kemungkinan ukuran gambar melebihi batas localStorage browser."
        );
        return;
      }

      emitFlash("success", "Halaman berhasil diperbarui.");
      router.push("/admin/settings");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="mb-0">Edit Halaman: {title}</h3>
        <Link href="/admin/settings" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left" /> Kembali
        </Link>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">
                  Judul Halaman <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">
                  Slug URL <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Eyebrow</label>
                <input
                  type="text"
                  className="form-control"
                  value={eyebrow}
                  onChange={(e) => setEyebrow(e.target.value)}
                />
              </div>
              <div className="col-md-8">
                <label className="form-label">Subjudul</label>
                <input
                  type="text"
                  className="form-control"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                />
              </div>
              <div className="col-12">
                <label className="form-label d-block">
                  Gambar Banner (Opsional — otomatis dikompresi)
                </label>
                {bannerImage && (
                  <div className="mb-2 d-flex align-items-start gap-2">
                    <img
                      src={bannerImage}
                      alt="Preview Banner"
                      className="img-thumbnail"
                      style={{ width: 180, height: 100, objectFit: "cover" }}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK_BANNER;
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      disabled={isUploading || isSaving}
                      onClick={() => setBannerImage("")}
                    >
                      Hapus Banner
                    </button>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  disabled={isUploading || isSaving}
                  className="form-control"
                  onChange={handleBannerFile}
                />
                {isUploading && (
                  <div className="form-text text-primary">
                    Memproses dan mengompresi gambar banner...
                  </div>
                )}
              </div>
              <div className="col-12">
                <label className="form-label">
                  Isi Konten Halaman <span className="text-danger">*</span>
                </label>
                <textarea
                  rows={10}
                  className="form-control"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                />
              </div>
              <div className="col-12">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="is_active"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="is_active">
                    Aktif / Dipublikasikan
                  </label>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-top d-flex gap-2">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isUploading || isSaving}
              >
                {isSaving ? "Menyimpan..." : "Perbarui Halaman"}
              </button>
              <Link href="/admin/settings" className="btn btn-secondary">
                Batal
              </Link>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default function AdminSettingsPageEdit() {
  const params = useParams();
  const pageId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [snapshot, setSnapshot] = useState({
    loaded: false,
    found: true,
    version: 0,
    initialValues: null,
  });

  useEffect(() => {
    const syncFromStore = () => {
      const next = loadCustomPageSnapshot(pageId);
      setSnapshot((prev) => ({
        loaded: true,
        found: next.found,
        version: prev.version + 1,
        initialValues: next.initialValues,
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
  }, [pageId]);

  if (snapshot.loaded && !snapshot.found) {
    return (
      <div className="card shadow-sm p-4">
        <h5>Halaman tidak ditemukan.</h5>
        <Link href="/admin/settings" className="btn btn-secondary mt-2">
          Kembali ke Pengaturan
        </Link>
      </div>
    );
  }

  return (
    <div>
      {snapshot.initialValues ? (
        <CustomPageEditForm
          key={`${pageId}-${snapshot.version}`}
          pageId={pageId}
          initialValues={snapshot.initialValues}
        />
      ) : (
        <div className="card shadow-sm p-4 text-muted">
          Memuat data halaman...
        </div>
      )}
    </div>
  );
}