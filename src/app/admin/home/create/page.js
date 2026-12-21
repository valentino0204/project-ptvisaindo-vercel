"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DEFAULT_SITE_DATA,
  loadSiteData,
  saveSiteData,
} from "@/data/siteStore";
import { isVideoMediaUrl, uploadAdminMedia } from "@/lib/uploadMedia";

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

function getHomeCreateSnapshot() {
  const data = loadSiteData();
  const s = {
    ...DEFAULT_SITE_DATA.settings,
    ...(data?.settings || {}),
  };
  return {
    heroTitle: s.home_hero_title || "",
    heroSubtitle: s.home_hero_subtitle || s.home_hero_desc || "",
  };
}

function HomeCreateForm({ initialValues }) {
  const router = useRouter();

  const [heroTitle, setHeroTitle] = useState(initialValues.heroTitle);
  const [heroSubtitle, setHeroSubtitle] = useState(initialValues.heroSubtitle);
  const [slide1, setSlide1] = useState("");
  const [mediaError, setMediaError] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  async function handleFileChange(e) {
    const input = e.target;
    const file = input?.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const result = await uploadAdminMedia(file, {
        maxImageBytes: 8 * 1024 * 1024,
        maxVideoBytes: 25 * 1024 * 1024,
        maxImageWidth: 1280,
        imageQuality: 0.78,
        preferBlobForImages: true,
      });

      setSlide1(result.url);
      setMediaError(false);

      emitFlash(
        "success",
        result.kind === "video"
          ? "Video berhasil diunggah ke storage. Klik Simpan Perubahan untuk menerapkan."
          : result.uploaded
          ? "Gambar berhasil diunggah ke storage. Klik Simpan Perubahan untuk menerapkan."
          : result.compressed
          ? "Gambar berhasil dikompresi dan siap disimpan."
          : "Gambar berhasil dimuat."
      );
    } catch (err) {
      emitFlash("error", err?.message || "Gagal memproses media.");
    } finally {
      setIsUploading(false);
      if (input) input.value = "";
    }
  }

  function handleClearMedia() {
    setSlide1("");
    setMediaError(false);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const cleanTitle = heroTitle.trim();
    const cleanSubtitle = heroSubtitle.trim();
    if (!cleanTitle) {
      emitFlash("error", "Judul utama (Hero) wajib diisi.");
      return;
    }

    setIsSaving(true);
    try {
      const current = loadSiteData();
      const isSlideVideo = isVideoMediaUrl(slide1);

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
          ...(slide1
            ? isSlideVideo
              ? { home_services_video: slide1 }
              : { home_hero_slide1: slide1 }
            : {}),
        },
      };

      const ok = saveSiteData(updated);
      if (!ok) {
        emitFlash(
          "error",
          "Gagal menyimpan perubahan. Kemungkinan ukuran data melebihi batas localStorage browser."
        );
        return;
      }

      emitFlash("success", "Konten Beranda berhasil disimpan.");
      router.refresh();
      router.push("/admin/home");
    } finally {
      setIsSaving(false);
    }
  }

  const isPreviewVideo = isVideoMediaUrl(slide1);

  return (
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
              Gambar Slide 1 / Video (Opsional — diunggah ke storage)
            </label>
            {slide1 && (
              <div className="mb-2">
                {isPreviewVideo ? (
                  mediaError ? (
                    <div className="alert alert-warning py-2 small mb-2">
                      Video gagal dimuat (kemungkinan sudah dihapus dari Blob).
                    </div>
                  ) : (
                    <video
                      key={slide1}
                      src={slide1}
                      autoPlay
                      controls
                      muted
                      loop
                      playsInline
                      className="rounded border d-block"
                      style={{ maxWidth: 280, maxHeight: 160 }}
                      onError={() => setMediaError(true)}
                    />
                  )
                ) : (
                  <img
                    key={slide1}
                    src={mediaError ? "/images/tongkang-1.jpg" : slide1}
                    alt="Preview Slide 1"
                    className="img-thumbnail d-block"
                    style={{ width: 220, height: 120, objectFit: "cover" }}
                    onError={() => setMediaError(true)}
                  />
                )}
                <div className="d-flex align-items-center gap-2 mt-1">
                  <div
                    className="text-muted small text-truncate"
                    style={{ maxWidth: 320 }}
                    title={slide1}
                  >
                    {slide1}
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm py-0 px-2"
                    onClick={handleClearMedia}
                    disabled={isUploading || isSaving}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            )}
            <input
              type="file"
              id="slide_image"
              accept=".jpg,.jpeg,.png,.webp,.mp4,.webm,.mov,image/*,video/mp4,video/webm,video/quicktime"
              disabled={isUploading || isSaving}
              className="form-control"
              onChange={handleFileChange}
            />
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
              {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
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

export default function AdminHomeCreatePage() {
  const [snapshot, setSnapshot] = useState(() => ({
    version: 0,
    values: getHomeCreateSnapshot(),
  }));

  useEffect(() => {
    const syncFromStore = () => {
      setSnapshot((prev) => ({
        version: prev.version + 1,
        values: getHomeCreateSnapshot(),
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
          <h3 className="mb-1">Tambah / Ubah Konten Beranda</h3>
          <p className="text-muted mb-0">
            Kelola konten utama halaman Beranda PT Visa Indo
          </p>
        </div>
        <Link href="/admin/home" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left" /> Kembali
        </Link>
      </div>

      <HomeCreateForm
        key={snapshot.version}
        initialValues={snapshot.values}
      />
    </div>
  );
}