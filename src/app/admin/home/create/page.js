"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DEFAULT_SITE_DATA,
  loadSiteData,
  saveSiteData,
} from "@/data/siteStore";

export default function AdminHomeCreatePage() {
  const router = useRouter();
  const initialSettings = {
    ...DEFAULT_SITE_DATA.settings,
    ...(loadSiteData().settings || {}),
  };

  const [heroTitle, setHeroTitle] = useState(
    initialSettings.home_hero_title || ""
  );
  const [heroSubtitle, setHeroSubtitle] = useState(
    initialSettings.home_hero_subtitle || initialSettings.home_hero_desc || ""
  );
  const [slide1, setSlide1] = useState("");

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideo = file.type.startsWith("video/");
    const maxBytes = isVideo ? 3 * 1024 * 1024 : 2 * 1024 * 1024;
    if (file.size > maxBytes) {
      alert(
        isVideo
          ? "Ukuran video maksimal 3 MB untuk penyimpanan browser."
          : "Ukuran gambar maksimal 2 MB."
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setSlide1(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const cleanTitle = heroTitle.trim();
    const cleanSubtitle = heroSubtitle.trim();
    if (!cleanTitle) return;

    const current = loadSiteData();
    const updated = {
      ...current,
      settings: {
        ...DEFAULT_SITE_DATA.settings,
        ...(current.settings || {}),
        home_hero_title: cleanTitle,
        home_hero_subtitle: cleanSubtitle,
        home_hero_desc:
          cleanSubtitle ||
          current.settings?.home_hero_desc ||
          DEFAULT_SITE_DATA.settings?.home_hero_desc ||
          "",
        ...(slide1 ? { home_hero_slide1: slide1 } : {}),
      },
    };

    const ok = saveSiteData(updated);
    if (!ok) {
      alert(
        "Gagal menyimpan perubahan. Kemungkinan ukuran gambar/video melebihi batas localStorage browser."
      );
      return;
    }

    window.dispatchEvent(
      new CustomEvent("ptvisaindo:flash-success", {
        detail: "Konten Beranda berhasil disimpan.",
      })
    );
    router.push("/admin/home");
  }

  const isPreviewVideo = slide1.startsWith("data:video/");

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">Tambah / Ubah Konten Beranda</h3>
          <p className="text-muted mb-0">
            Kelola konten utama halaman Beranda PT Visa Indo
          </p>
        </div>
        <Link href="/admin/home" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left" /> Kembali
        </Link>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="hero_title" className="form-label">
                Judul Utama (Hero)
              </label>
              <input
                type="text"
                id="hero_title"
                className="form-control"
                value={heroTitle}
                onChange={(e) => setHeroTitle(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="hero_subtitle" className="form-label">
                Subjudul / Tagline
              </label>
              <textarea
                id="hero_subtitle"
                rows={3}
                className="form-control"
                value={heroSubtitle}
                onChange={(e) => setHeroSubtitle(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="slide_image" className="form-label d-block">
                Gambar Slide 1 / Media (Opsional — JPG, PNG, WEBP maks. 2 MB;
                MP4 maks. 3 MB)
              </label>
              {slide1 &&
                (isPreviewVideo ? (
                  <video
                    src={slide1}
                    controls
                    muted
                    className="rounded border mb-2 d-block"
                    style={{ maxWidth: 280, maxHeight: 160 }}
                  />
                ) : (
                  <img
                    src={slide1}
                    alt="Preview Slide 1"
                    className="img-thumbnail mb-2 d-block"
                    style={{ width: 220, height: 120, objectFit: "cover" }}
                  />
                ))}
              <input
                type="file"
                id="slide_image"
                accept=".jpg,.jpeg,.png,.webp,.mp4,image/*,video/mp4"
                className="form-control"
                onChange={handleFileChange}
              />
            </div>

            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary">
                <i className="bi bi-check-lg" /> Simpan Perubahan
              </button>
              <Link href="/admin/home" className="btn btn-secondary">
                Batal
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}