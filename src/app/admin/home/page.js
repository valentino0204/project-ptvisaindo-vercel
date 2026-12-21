"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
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

function MediaErrorBox({ message, onReset, disabled }) {
  return (
    <div className="alert alert-warning py-2 px-2 small mb-2">
      <div>{message}</div>
      {onReset && (
        <button
          type="button"
          className="btn btn-outline-dark btn-sm py-0 px-2 mt-1"
          disabled={disabled}
          onClick={onReset}
        >
          Reset ke Default
        </button>
      )}
    </div>
  );
}

function MediaSurface({
  url,
  alt,
  fallbackSrc,
  isVideo,
  videoClassName,
  videoStyle,
  imgClassName,
  imgStyle,
  errorLabel,
  onClear,
  disabled,
}) {
  const [hasError, setHasError] = useState(false);

  if (!url) {
    return (
      <div
        className="border rounded bg-white text-muted small d-flex align-items-center justify-content-center mb-2"
        style={videoStyle || imgStyle}
      >
        Belum ada media
      </div>
    );
  }

  if (isVideo) {
    if (hasError) {
      return (
        <MediaErrorBox
          message={
            errorLabel ||
            "Video gagal dimuat (kemungkinan sudah dihapus dari Blob)."
          }
          onReset={onClear}
          disabled={disabled}
        />
      );
    }

    return (
      <video
        src={url}
        autoPlay
        muted
        loop
        playsInline
        controls
        preload="metadata"
        className={videoClassName}
        style={videoStyle}
        onError={() => setHasError(true)}
      />
    );
  }

  return (
    <img
      src={hasError && fallbackSrc ? fallbackSrc : url}
      alt={alt}
      className={imgClassName}
      style={imgStyle}
      onError={() => setHasError(true)}
    />
  );
}

function SafeMediaPreview(props) {
  return (
    <MediaSurface
      key={`${props.isVideo ? "v" : "i"}:${props.url || ""}`}
      {...props}
    />
  );
}

export default function AdminHomeIndexPage() {
  const [activeTab, setActiveTab] = useState("hm-hero");
  const [formSettings, setFormSettings] = useState(DEFAULT_SITE_DATA.settings);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const isBusyRef = useRef(false);

  useEffect(() => {
    isBusyRef.current = isUploading || isSaving;
  }, [isUploading, isSaving]);

  useEffect(() => {
    const syncStore = () => {
      if (isBusyRef.current) return;
      const loaded = loadSiteData();
      setFormSettings({
        ...DEFAULT_SITE_DATA.settings,
        ...(loaded.settings || {}),
      });
    };

    syncStore();
    window.addEventListener("storage", syncStore);
    window.addEventListener("ptvisaindo:data-updated", syncStore);
    return () => {
      window.removeEventListener("storage", syncStore);
      window.removeEventListener("ptvisaindo:data-updated", syncStore);
    };
  }, []);

  const val = (key, fallback = "") =>
    formSettings[key] !== undefined ? formSettings[key] : fallback;

  const setField = (key, value) => {
    setFormSettings((prev) => ({ ...prev, [key]: value }));
  };

  async function handleMediaUpload(e, key, options = {}) {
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
        ...options,
      });

      setField(key, result.url);
      emitFlash(
        "success",
        result.kind === "video"
          ? "Video berhasil diunggah ke storage. Klik Simpan untuk menerapkan."
          : result.uploaded
          ? "Gambar berhasil diunggah ke storage. Klik Simpan untuk menerapkan."
          : result.compressed
          ? "Gambar berhasil dikompresi. Klik Simpan untuk menerapkan."
          : "Gambar berhasil dimuat. Klik Simpan untuk menerapkan."
      );
    } catch (err) {
      emitFlash("error", err?.message || "Gagal memproses media.");
    } finally {
      setIsUploading(false);
      if (input) input.value = "";
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    setIsSaving(true);

    try {
      const latest = loadSiteData();
      const heroDesc = (formSettings.home_hero_desc || "").trim();

      const updatedSettings = {
        ...DEFAULT_SITE_DATA.settings,
        ...(latest.settings || {}),
        ...formSettings,
        home_hero_desc: heroDesc,
        home_hero_subtitle: heroDesc || formSettings.home_hero_subtitle || "",
      };

      const updated = {
        ...latest,
        settings: updatedSettings,
      };

      const ok = saveSiteData(updated);
      if (!ok) {
        emitFlash(
          "error",
          "Gagal menyimpan perubahan. Kemungkinan ukuran data melebihi batas localStorage browser."
        );
        return;
      }

      setFormSettings(updatedSettings);
      emitFlash("success", "Pengaturan halaman Beranda berhasil disimpan.");
    } finally {
      setIsSaving(false);
    }
  }

  const slides = [1, 2, 3].map((num) => ({
    num,
    fallback: `/images/tongkang-${num}.jpg`,
    path: val(`home_hero_slide${num}`, `/images/tongkang-${num}.jpg`),
  }));

  const srvVideo = val("home_services_video", "/videos/coal-barge-bg-1.mp4");
  const isSrvVideo = isVideoMediaUrl(srvVideo);
  const isBusy = isUploading || isSaving;

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h3 className="mb-1">Kelola Halaman Beranda</h3>
          <p className="text-muted mb-0">
            Atur slider hero (setiap slide bisa gambar atau video), profil
            singkat, video layanan, dan CTA
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link href="/admin/home/create" className="btn btn-success btn-sm">
            <i className="bi bi-plus-lg me-1" /> Tambah Konten
          </Link>
          <Link
            href="/admin/home/1/edit"
            className="btn btn-outline-primary btn-sm"
          >
            <i className="bi bi-pencil-square me-1" /> Edit Ringkas
          </Link>
          <Link
            href="/admin/dashboard"
            className="btn btn-outline-secondary btn-sm"
          >
            <i className="bi bi-arrow-left" /> Dashboard
          </Link>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <ul className="nav nav-tabs mb-3" role="tablist">
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link ${
                    activeTab === "hm-hero" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("hm-hero")}
                >
                  1. Hero Slider (Gambar / Video)
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link ${
                    activeTab === "hm-about" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("hm-about")}
                >
                  2. Tentang Perusahaan
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link ${
                    activeTab === "hm-services" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("hm-services")}
                >
                  3. Video &amp; Layanan Utama
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link ${
                    activeTab === "hm-cta" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("hm-cta")}
                >
                  4. Banner CTA Bawah
                </button>
              </li>
            </ul>

            {/* TAB 1: HERO SLIDER */}
            {activeTab === "hm-hero" && (
              <div>
                <h6 className="fw-bold text-primary mb-1">
                  3 Slide Background Hero (Klik Manual)
                </h6>
                <p className="text-muted small mb-3">
                  Setiap slide bebas diisi <strong>gambar</strong> maupun{" "}
                  <strong>video (diunggah ke storage, maks. 25 MB)</strong>.
                </p>

                <div className="row g-3 mb-4">
                  {slides.map(({ num, path, fallback }) => {
                    const isVideo = isVideoMediaUrl(path);
                    return (
                      <div key={num} className="col-md-4">
                        <div className="border rounded p-2 bg-light h-100">
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <span className="fw-semibold small">
                              Slide {num}
                            </span>
                            <span
                              className={`badge ${
                                isVideo ? "bg-danger" : "bg-primary"
                              }`}
                            >
                              {isVideo ? "Video" : "Gambar"}
                            </span>
                          </div>

                          <SafeMediaPreview
                            url={path}
                            alt={`Slide ${num}`}
                            fallbackSrc={fallback}
                            isVideo={isVideo}
                            videoClassName="w-100 rounded mb-2 border"
                            videoStyle={{ height: 130, objectFit: "cover" }}
                            imgClassName="w-100 rounded mb-2 border"
                            imgStyle={{ height: 130, objectFit: "cover" }}
                            errorLabel={`Video Slide ${num} gagal dimuat.`}
                            disabled={isBusy}
                            onClear={() =>
                              setField(`home_hero_slide${num}`, fallback)
                            }
                          />

                          <div
                            className="text-muted small text-truncate mb-2"
                            title={path}
                          >
                            {path}
                          </div>

                          <label className="form-label small mb-1">
                            Ganti Media Slide {num} (Gambar / Video)
                          </label>
                          <input
                            type="file"
                            accept="image/*,video/mp4,video/webm,video/quicktime"
                            disabled={isBusy}
                            className="form-control form-control-sm"
                            onChange={(e) =>
                              handleMediaUpload(e, `home_hero_slide${num}`)
                            }
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <h6 className="fw-bold text-primary mb-3">Teks Hero</h6>
                <div className="row g-3">
                  <div className="col-md-4">
                    <label className="form-label">Eyebrow Hero</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val("home_hero_eyebrow")}
                      onChange={(e) =>
                        setField("home_hero_eyebrow", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-5">
                    <label className="form-label">Judul Utama</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val("home_hero_title")}
                      onChange={(e) =>
                        setField("home_hero_title", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Kata Highlight Oranye</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val("home_hero_highlight")}
                      onChange={(e) =>
                        setField("home_hero_highlight", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Deskripsi Hero</label>
                    <textarea
                      rows={2}
                      className="form-control"
                      value={val("home_hero_desc")}
                      onChange={(e) =>
                        setField("home_hero_desc", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Teks Tombol Utama</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val("home_hero_btn1_text")}
                      onChange={(e) =>
                        setField("home_hero_btn1_text", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Teks Tombol Kedua</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val("home_hero_btn2_text")}
                      onChange={(e) =>
                        setField("home_hero_btn2_text", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Catatan Bawah Hero</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val("home_hero_note")}
                      onChange={(e) =>
                        setField("home_hero_note", e.target.value)
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: TENTANG PERUSAHAAN */}
            {activeTab === "hm-about" && (
              <div>
                <div className="row g-3 mb-4">
                  <div className="col-md-4">
                    <label className="form-label">Eyebrow</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val("home_about_eyebrow")}
                      onChange={(e) =>
                        setField("home_about_eyebrow", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-8">
                    <label className="form-label">Judul Section</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val("home_about_title")}
                      onChange={(e) =>
                        setField("home_about_title", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Paragraf 1</label>
                    <textarea
                      rows={3}
                      className="form-control"
                      value={val("home_about_p1")}
                      onChange={(e) =>
                        setField("home_about_p1", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Paragraf 2</label>
                    <textarea
                      rows={3}
                      className="form-control"
                      value={val("home_about_p2")}
                      onChange={(e) =>
                        setField("home_about_p2", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Teks Tombol</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val("home_about_btn_text")}
                      onChange={(e) =>
                        setField("home_about_btn_text", e.target.value)
                      }
                    />
                  </div>
                </div>

                <div className="row g-3">
                  {[1, 2].map((c) => (
                    <div key={c} className="col-md-6">
                      <div className="border rounded p-3 bg-light">
                        <h6 className="fw-bold mb-2">Kartu Sisi Kanan {c}</h6>
                        <div className="mb-2">
                          <label className="form-label small mb-1">
                            Ikon (Bootstrap Icon)
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            value={val(`home_about_card${c}_icon`)}
                            onChange={(e) =>
                              setField(
                                `home_about_card${c}_icon`,
                                e.target.value
                              )
                            }
                          />
                        </div>
                        <div className="mb-2">
                          <label className="form-label small mb-1">
                            Judul Kartu
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            value={val(`home_about_card${c}_title`)}
                            onChange={(e) =>
                              setField(
                                `home_about_card${c}_title`,
                                e.target.value
                              )
                            }
                          />
                        </div>
                        <div>
                          <label className="form-label small mb-1">
                            Deskripsi Kartu
                          </label>
                          <textarea
                            rows={2}
                            className="form-control form-control-sm"
                            value={val(`home_about_card${c}_desc`)}
                            onChange={(e) =>
                              setField(
                                `home_about_card${c}_desc`,
                                e.target.value
                              )
                            }
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: VIDEO & LAYANAN UTAMA */}
            {activeTab === "hm-services" && (
              <div>
                <div className="row g-3 mb-4 align-items-center">
                  <div className="col-md-4">
                    <SafeMediaPreview
                      url={srvVideo}
                      alt="Preview Layanan"
                      fallbackSrc="/images/tongkang-1.jpg"
                      isVideo={isSrvVideo}
                      videoClassName="w-100 rounded border"
                      videoStyle={{ height: 150, objectFit: "cover" }}
                      imgClassName="w-100 rounded border"
                      imgStyle={{ height: 150, objectFit: "cover" }}
                      errorLabel="Video layanan gagal dimuat (kemungkinan sudah dihapus dari Blob)."
                      disabled={isBusy}
                      onClear={() =>
                        setField(
                          "home_services_video",
                          "/videos/coal-barge-bg-1.mp4"
                        )
                      }
                    />
                  </div>
                  <div className="col-md-8">
                    <label htmlFor="services_video" className="form-label">
                      Ganti Video Background Bagian &quot;Layanan Utama
                      Kami&quot; (MP4 / WebM / MOV maks. 25 MB)
                    </label>
                    <input
                      type="file"
                      id="services_video"
                      accept="video/mp4,video/webm,video/quicktime"
                      disabled={isBusy}
                      className="form-control"
                      onChange={(e) =>
                        handleMediaUpload(e, "home_services_video")
                      }
                    />
                    <div
                      className="text-muted small text-truncate mt-1"
                      title={srvVideo}
                    >
                      {srvVideo}
                    </div>
                    <div className="form-text">
                      3 kartu layanan utama di bawah section ini otomatis
                      mengambil 3 layanan aktif pertama dari menu{" "}
                      <strong>Layanan</strong>.
                    </div>
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-4">
                    <label className="form-label">Eyebrow</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val("home_services_eyebrow")}
                      onChange={(e) =>
                        setField("home_services_eyebrow", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-8">
                    <label className="form-label">Judul Section</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val("home_services_title")}
                      onChange={(e) =>
                        setField("home_services_title", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-8">
                    <label className="form-label">Subjudul / Deskripsi</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val("home_services_desc")}
                      onChange={(e) =>
                        setField("home_services_desc", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Teks Tombol</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val("home_services_btn_text")}
                      onChange={(e) =>
                        setField("home_services_btn_text", e.target.value)
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: CTA BAWAH */}
            {activeTab === "hm-cta" && (
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Eyebrow CTA</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val("home_cta_eyebrow")}
                    onChange={(e) =>
                      setField("home_cta_eyebrow", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-8">
                  <label className="form-label">Judul CTA</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val("home_cta_title")}
                    onChange={(e) =>
                      setField("home_cta_title", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-8">
                  <label className="form-label">Deskripsi CTA</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val("home_cta_desc")}
                    onChange={(e) => setField("home_cta_desc", e.target.value)}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Teks Tombol CTA</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val("home_cta_btn_text")}
                    onChange={(e) =>
                      setField("home_cta_btn_text", e.target.value)
                    }
                  />
                </div>
              </div>
            )}

            <div className="mt-4 pt-3 border-top">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isBusy}
              >
                <i className="bi bi-check-lg me-1" />{" "}
                {isUploading
                  ? "Memproses Media..."
                  : isSaving
                  ? "Menyimpan..."
                  : "Simpan Pengaturan Halaman Beranda"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}