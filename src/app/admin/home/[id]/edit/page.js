"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DEFAULT_SITE_DATA,
  loadSiteData,
  saveSiteData,
} from "@/data/siteStore";

const DEFAULT_SLIDES = {
  1: "/images/tongkang-1.jpg",
  2: "/images/tongkang-2.jpg",
  3: "/images/tongkang-3.jpg",
};
const DEFAULT_VIDEO = "/videos/coal-barge-bg-1.mp4";

export default function AdminHomeEditPage() {
  const router = useRouter();
  const [heroTitle, setHeroTitle] = useState("");
  const [heroSubtitle, setHeroSubtitle] = useState("");
  const [slides, setSlides] = useState(DEFAULT_SLIDES);
  const [srvVideo, setSrvVideo] = useState(DEFAULT_VIDEO);

  useEffect(() => {
    const data = loadSiteData();
    const s = {
      ...DEFAULT_SITE_DATA.settings,
      ...(data.settings || {}),
    };

    setHeroTitle(s.home_hero_title || "");
    setHeroSubtitle(s.home_hero_subtitle || s.home_hero_desc || "");
    setSlides({
      1: s.home_hero_slide1 || DEFAULT_SLIDES[1],
      2: s.home_hero_slide2 || DEFAULT_SLIDES[2],
      3: s.home_hero_slide3 || DEFAULT_SLIDES[3],
    });
    setSrvVideo(s.home_services_video || DEFAULT_VIDEO);
  }, []);

  function handleSlideFile(num, e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran gambar maksimal 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setSlides((prev) => ({ ...prev, [num]: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  }

  function handleVideoFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      alert(
        "Ukuran video terlalu besar untuk penyimpanan browser (maks. 3 MB). Untuk video HD, letakkan file di folder /public/videos/."
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setSrvVideo(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const current = loadSiteData();
    const cleanTitle = heroTitle.trim();
    const cleanSubtitle = heroSubtitle.trim();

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
        home_hero_slide1: slides[1],
        home_hero_slide2: slides[2],
        home_hero_slide3: slides[3],
        home_services_video: srvVideo,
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
        detail: "Konten Beranda berhasil diperbarui.",
      })
    );
    router.push("/admin/home");
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">Edit Konten Beranda</h3>
          <p className="text-muted mb-0">
            Perbarui konten utama, slide hero, dan video layanan PT Visa Indo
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
              <label htmlFor="home_hero_title" className="form-label">
                Judul Hero
              </label>
              <input
                type="text"
                id="home_hero_title"
                className="form-control"
                value={heroTitle}
                onChange={(e) => setHeroTitle(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="home_hero_subtitle" className="form-label">
                Subjudul Hero
              </label>
              <textarea
                id="home_hero_subtitle"
                rows={3}
                className="form-control"
                value={heroSubtitle}
                onChange={(e) => setHeroSubtitle(e.target.value)}
              />
            </div>

            <div className="row">
              {[1, 2, 3].map((index) => (
                <div key={index} className="col-md-4 mb-3">
                  <label className="form-label d-block">
                    Slide Hero {index}
                  </label>
                  {slides[index] && (
                    <img
                      src={slides[index]}
                      alt={`Slide Hero ${index}`}
                      className="img-thumbnail mb-2"
                      style={{ width: "100%", height: 120, objectFit: "cover" }}
                    />
                  )}
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/*"
                    className="form-control"
                    onChange={(e) => handleSlideFile(index, e)}
                  />
                </div>
              ))}
            </div>

            <div className="mb-4">
              <label className="form-label d-block">Video Layanan Utama</label>
              {srvVideo && (
                <video
                  src={srvVideo}
                  controls
                  muted
                  className="rounded border mb-2 d-block"
                  style={{ maxWidth: 360, maxHeight: 200 }}
                />
              )}
              <input
                type="file"
                accept=".mp4,.webm,video/mp4,video/webm"
                className="form-control"
                onChange={handleVideoFile}
              />
              <div className="form-text">
                Disarankan di bawah 3 MB agar tidak memenuhi kuota penyimpanan
                browser.
              </div>
            </div>

            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary">
                <i className="bi bi-check-lg" /> Perbarui Beranda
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