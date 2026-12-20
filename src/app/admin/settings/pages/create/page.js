"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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

function toSlug(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function ensureUniqueSlug(baseSlug, existingPages) {
  const used = new Set(
    (existingPages || []).map((p) => String(p.slug || "").toLowerCase())
  );
  if (!used.has(baseSlug)) return baseSlug;
  let counter = 2;
  while (used.has(`${baseSlug}-${counter}`)) {
    counter += 1;
  }
  return `${baseSlug}-${counter}`;
}

export default function AdminSettingsPageCreate() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [eyebrow, setEyebrow] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [bannerImage, setBannerImage] = useState("");
  const [content, setContent] = useState("");
  const [addToNavbar, setAddToNavbar] = useState(true);
  const [isActive, setIsActive] = useState(true);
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
    const cleanContent = content.trim();
    if (!cleanTitle || !cleanContent) {
      emitFlash("error", "Judul halaman dan isi konten wajib diisi.");
      return;
    }

    setIsSaving(true);
    try {
      const current = loadSiteData();
      const existingPages = Array.isArray(current.customPages)
        ? current.customPages
        : [];

      const baseSlug = toSlug(slug || cleanTitle) || `halaman-${Date.now()}`;
      const finalSlug = ensureUniqueSlug(baseSlug, existingPages);

      const nextPageId =
        existingPages.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) +
        1;

      const newPage = {
        id: nextPageId,
        title: cleanTitle,
        slug: finalSlug,
        eyebrow: eyebrow.trim(),
        subtitle: subtitle.trim(),
        banner_image: bannerImage,
        content,
        is_active: isActive,
      };

      let nextMenus = Array.isArray(current.navMenus) ? current.navMenus : [];
      if (addToNavbar) {
        const targetUrl = `/halaman/${finalSlug}`;
        const alreadyExists = nextMenus.some((m) => m.url === targetUrl);
        if (!alreadyExists) {
          const nextMenuId =
            nextMenus.reduce((max, m) => Math.max(max, Number(m.id) || 0), 0) +
            1;
          nextMenus = [
            ...nextMenus,
            {
              id: nextMenuId,
              label: cleanTitle,
              url: targetUrl,
              sort_order: nextMenus.length + 1,
              is_button: false,
              is_active: isActive,
            },
          ];
        }
      }

      const ok = saveSiteData({
        ...current,
        customPages: [...existingPages, newPage],
        navMenus: nextMenus,
      });

      if (!ok) {
        emitFlash(
          "error",
          "Gagal menyimpan halaman baru. Kemungkinan ukuran gambar melebihi batas localStorage browser."
        );
        return;
      }

      emitFlash("success", "Halaman baru berhasil dibuat.");
      router.push("/admin/settings");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="mb-0">Buat Halaman Website Baru</h3>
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
                  placeholder="Contoh: Kebijakan Mutu & K3"
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Slug URL (Opsional)</label>
                <input
                  type="text"
                  className="form-control"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="Otomatis dari judul jika dikosongkan"
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Eyebrow (Label Kecil Atas)</label>
                <input
                  type="text"
                  className="form-control"
                  value={eyebrow}
                  onChange={(e) => setEyebrow(e.target.value)}
                  placeholder="Contoh: Komitmen Perusahaan"
                />
              </div>
              <div className="col-md-8">
                <label className="form-label">Subjudul / Ringkasan</label>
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
              <div className="col-md-6">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="add_to_navbar"
                    checked={addToNavbar}
                    onChange={(e) => setAddToNavbar(e.target.checked)}
                  />
                  <label
                    className="form-check-label fw-semibold"
                    htmlFor="add_to_navbar"
                  >
                    Otomatis tambahkan ke Menu Navbar &amp; Footer
                  </label>
                </div>
              </div>
              <div className="col-md-6">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="is_active"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="is_active">
                    Publikasikan halaman sekarang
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
                {isSaving ? "Menyimpan..." : "Simpan Halaman"}
              </button>
              <Link href="/admin/settings" className="btn btn-secondary">
                Batal
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}