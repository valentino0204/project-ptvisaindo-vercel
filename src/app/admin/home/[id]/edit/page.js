"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DEFAULT_SITE_DATA,
  loadSiteData,
  saveSiteData,
} from "@/data/siteStore";
import { isVideoMediaUrl, uploadAdminMedia } from "@/lib/uploadMedia";

const DEFAULT_SLIDES = {
  1: "/images/tongkang-1.jpg",
  2: "/images/tongkang-2.jpg",
  3: "/images/tongkang-3.jpg",
};
const DEFAULT_VIDEO = "/videos/coal-barge-bg-1.mp4";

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

function getHomeSnapshot() {
  const data = loadSiteData();
  const s = {
    ...DEFAULT_SITE_DATA.settings,
    ...(data?.settings || {}),
  };

  return {
    heroTitle: s.home_hero_title || "",
    heroSubtitle: s.home_hero_subtitle || s.home_hero_desc || "",
    slides: {
      1: s.home_hero_slide1 || DEFAULT_SLIDES[1],
      2: s.home_hero_slide2 || DEFAULT_SLIDES[2],
      3: s.home_hero_slide3 || DEFAULT_SLIDES[3],
    },
    srvVideo: s.home_services_video || DEFAULT_VIDEO,
  };
}

function HomeEditForm({ initialValues }) {
  const router = useRouter();
  const videoRef = useRef(null);

  const [heroTitle, setHeroTitle] = useState(initialValues.heroTitle);
  const [heroSubtitle, setHeroSubtitle] = useState(initialValues.heroSubtitle);
  const [slides, setSlides] = useState(initialValues.slides);
  const [srvVideo, setSrvVideo] = useState(initialValues.srvVideo);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSlideFile(num, e) {
    const input = e.target;
    const file = input?.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const result = await uploadAdminMedia(file, {
        maxImageBytes: 8 * 1024 * 1024,
        maxImageWidth: 1280,
        imageQuality: 0.78,
        preferBlobForImages: true,
      });
      if (result.kind !== "image") {
        throw new Error("Slide hero harus berupa file gambar.");
      }
      setSlides((prev) => ({ ...prev, [num]: result.url }));
      emitFlash(
        "success",
        result.uploaded
          ? `Slide Hero ${num} berhasil diunggah ke storage.`
          : result.compressed
          ? `Slide Hero ${num} berhasil dikompresi.`
          : `Slide Hero ${num} berhasil dimuat.`
      );
    } catch (err) {
      emitFlash("error", err?.message || `Gagal memproses Slide Hero ${num}.`);
    } finally {
      setIsUploading(false);
      if (input) input.value = "";
    }
  }

  async function handleVideoFile(e) {
    const input = e.target;
    const file = input?.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const result = await uploadAdminMedia(file, {
        maxVideoBytes: 25 * 1024 * 1024,
      });
      if (result.kind !== "video") {
        throw new Error("Pilih file video MP4, WebM, atau MOV.");
      }
      setSrvVideo(result.url);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.load();
        }
      }, 0);
      emitFlash(
        "success",
        "Video layanan berhasil diunggah. Klik Perbarui Beranda untuk menyimpan."
      );
    } catch (err) {
      emitFlash("error", err?.message || "Gagal mengunggah video layanan.");
    } finally {
      setIsUploading(false);
      if (input) input.value = "";
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    setIsSaving(true);

    try {
      const current = loadSiteData();
      const cleanTitle = heroTitle.trim();
      const cleanSubtitle = heroSubtitle.trim();

      const updated = {
        ...current,
        settings: {
          ...DEFAULT_SITE_DATA.settings,
          ...(current?.settings || {}),
          home_hero_title: cleanTitle,
          home_hero_subtitle: cleanSubtitle,
          home_hero_desc:
            cleanSubtitle ||
            current?.settings?.home_hero_desc ||
            DEFAULT_SITE_DATA.settings?.home_hero_desc ||
            "",
          home_hero_slide1: slides[1] || DEFAULT_SLIDES[1],
          home_hero_slide2: slides[2] || DEFAULT_SLIDES[2],
          home_hero_slide3: slides[3] || DEFAULT_SLIDES[3],
          home_services_video: srvVideo || DEFAULT_VIDEO,
        },
      };

      const ok = saveSiteData(updated);
      if (!ok) {
        emitFlash(
          "error",
          "Gagal menyimpan perubahan. Ukuran data kemungkinan melebihi kuota localStorage browser."
        );
        return;
      }

      emitFlash("success", "Konten Beranda berhasil diperbarui.");
      router.refresh();
      router.push("/admin/home");
    } finally {
      setIsSaving(false);
    }
  }

  const videoIsPlayable = isVideoMediaUrl(srvVideo);

  return (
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
                  <>
                    <img
                      key={slides[index]}
                      src={slides[index]}
                      alt={`Slide Hero ${index}`}
                      className="img-thumbnail mb-1 d-block"
                      style={{ width: "100%", height: 120, objectFit: "cover" }}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = DEFAULT_SLIDES[index];
                      }}
                    />
                    <div
                      className="text-muted small text-truncate mb-2"
                      title={slides[index]}
                    >
                      {slides[index]}
                    </div>
                  </>
                )}
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/*"
                  disabled={isUploading || isSaving}
                  className="form-control"
                  onChange={(e) => handleSlideFile(index, e)}
                />
              </div>
            ))}
          </div>

          <div className="mb-4">
            <label className="form-label d-block">Video Layanan Utama</label>
            {srvVideo && (
              <>
                <video
                  ref={videoRef}
                  key={
                    srvVideo.startsWith("data:")
                      ? srvVideo.slice(0, 64)
                      : srvVideo
                  }
                  src={videoIsPlayable ? srvVideo : DEFAULT_VIDEO}
                  poster={DEFAULT_SLIDES[1]}
                  controls
                  muted
                  playsInline
                  onError={() =>
                    emitFlash(
                      "error",
                      "Preview video gagal dimuat. Pastikan URL atau file MP4 valid."
                    )
                  }
                  className="rounded border mb-1 d-block"
                  style={{ maxWidth: 360, maxHeight: 200 }}
                />
                <div
                  className="text-muted small text-truncate mb-2"
                  style={{ maxWidth: 360 }}
                  title={srvVideo}
                >
                  {srvVideo}
                </div>
              </>
            )}
            <input
              type="file"
              accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime"
              disabled={isUploading || isSaving}
              className="form-control"
              onChange={handleVideoFile}
            />
            <div className="form-text">
              Video diunggah ke storage (maks. 25 MB); yang disimpan di browser
              hanya URL-nya.
            </div>
            {isUploading && (
              <div className="form-text text-primary">
                Memproses / mengunggah media...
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
              {isSaving ? "Menyimpan..." : "Perbarui Beranda"}
            </button>
            <Link href="/admin/home" className="btn btn-secondary">
              Batal
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminHomeEditPage() {
  const [snapshot, setSnapshot] = useState(() => ({
    version: 0,
    values: {
      heroTitle: "",
      heroSubtitle: "",
      slides: DEFAULT_SLIDES,
      srvVideo: DEFAULT_VIDEO,
    },
  }));

  useEffect(() => {
    const syncFromStore = () => {
      setSnapshot((prev) => ({
        version: prev.version + 1,
        values: getHomeSnapshot(),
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
          <h3 className="mb-1">Edit Konten Beranda</h3>
          <p className="text-muted mb-0">
            Perbarui konten utama, slide hero, dan video layanan PT Visa Indo
          </p>
        </div>
        <Link href="/admin/home" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left" /> Kembali
        </Link>
      </div>

      <HomeEditForm
        key={snapshot.version}
        initialValues={snapshot.values}
      />
    </div>
  );
}