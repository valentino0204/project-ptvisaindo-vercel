"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { loadSiteData, saveSiteData } from "@/data/siteStore";

export default function AdminSettingsPageEdit() {
  const params = useParams();
  const router = useRouter();
  const pageId = Number(
    Array.isArray(params?.id) ? params.id[0] : params?.id
  );

  const [found, setFound] = useState(true);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [eyebrow, setEyebrow] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [bannerImage, setBannerImage] = useState("");
  const [content, setContent] = useState("");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    const data = loadSiteData();
    const target = (data.customPages || []).find(
      (p) => Number(p.id) === pageId
    );
    if (!target) {
      setFound(false);
      return;
    }
    setTitle(target.title || "");
    setSlug(target.slug || "");
    setEyebrow(target.eyebrow || "");
    setSubtitle(target.subtitle || "");
    setBannerImage(target.banner_image || "");
    setContent(target.content || "");
    setIsActive(target.is_active !== false);
  }, [pageId]);

  function handleBannerFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran gambar maksimal 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setBannerImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim() || !slug.trim() || !content.trim()) return;

    const current = loadSiteData();
    const updatedPages = (current.customPages || []).map((p) =>
      Number(p.id) === pageId
        ? {
            ...p,
            title: title.trim(),
            slug: slug.trim(),
            eyebrow: eyebrow.trim(),
            subtitle: subtitle.trim(),
            banner_image: bannerImage,
            content,
            is_active: isActive,
          }
        : p
    );

    saveSiteData({
      ...current,
      customPages: updatedPages,
    });

    window.dispatchEvent(
      new CustomEvent("ptvisaindo:flash-success", {
        detail: "Halaman berhasil diperbarui.",
      })
    );
    router.push("/admin/settings");
  }

  if (!found) {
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
                <label className="form-label">
                  Ganti Gambar Banner (Opsional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  className="form-control"
                  onChange={handleBannerFile}
                />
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

            <div className="mt-4 pt-3 border-top">
              <button type="submit" className="btn btn-primary">
                Perbarui Halaman
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}