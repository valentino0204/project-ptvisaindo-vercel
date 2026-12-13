"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loadSiteData, saveSiteData } from "@/data/siteStore";

export default function AdminHomeCreatePage() {
  const router = useRouter();
  const [heroTitle, setHeroTitle] = useState("");
  const [heroSubtitle, setHeroSubtitle] = useState("");
  const [slide1, setSlide1] = useState("");

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("Ukuran file maksimal 5 MB.");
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
    if (!heroTitle.trim()) return;

    const current = loadSiteData();
    const updated = {
      ...current,
      settings: {
        ...current.settings,
        home_hero_title: heroTitle.trim(),
        home_hero_desc: heroSubtitle.trim() || current.settings.home_hero_desc,
        ...(slide1 ? { home_hero_slide1: slide1 } : {}),
      },
    };
    saveSiteData(updated);
    window.dispatchEvent(
      new CustomEvent("ptvisaindo:flash-success", {
        detail: "Konten Beranda berhasil disimpan.",
      })
    );
    router.push("/admin/home");
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">Tambah Konten Beranda</h3>
          <p className="text-muted mb-0">
            Kelola konten halaman Beranda PT Visa Indo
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
              <label htmlFor="slide_image" className="form-label">
                Gambar Slide / Media (Opsional — JPG, JPEG, PNG, WEBP, MP4)
              </label>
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