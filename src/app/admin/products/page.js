"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  DEFAULT_SITE_DATA,
  loadSiteData,
  saveSiteData,
} from "@/data/siteStore";
import { isVideoMediaUrl, uploadAdminMedia } from "@/lib/uploadMedia";

const DEFAULT_BANNER_MEDIA = "/images/tongkang-1.jpg";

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

function BannerMediaSurface({ url, isVideo, disabled, onReset }) {
  const [hasError, setHasError] = useState(false);

  if (!url) {
    return (
      <div
        className="w-100 rounded border bg-light text-muted small d-flex align-items-center justify-content-center"
        style={{ height: 150 }}
      >
        Belum ada media banner
      </div>
    );
  }

  if (isVideo) {
    if (hasError) {
      return (
        <div className="alert alert-warning py-2 px-3 small mb-0">
          <div>
            Video banner gagal dimuat (kemungkinan sudah dihapus dari Blob).
          </div>
          {onReset && (
            <button
              type="button"
              className="btn btn-outline-dark btn-sm py-0 px-2 mt-2"
              disabled={disabled}
              onClick={onReset}
            >
              Reset ke Default
            </button>
          )}
        </div>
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
        className="w-100 rounded border"
        style={{ height: 150, objectFit: "cover" }}
        onError={() => setHasError(true)}
      />
    );
  }

  return (
    <img
      src={hasError ? DEFAULT_BANNER_MEDIA : url}
      alt="Banner Produk"
      className="w-100 rounded border"
      style={{ height: 150, objectFit: "cover" }}
      onError={() => setHasError(true)}
    />
  );
}

function BannerMediaPreview({ url, isVideo, disabled, onReset }) {
  return (
    <BannerMediaSurface
      key={`${isVideo ? "v" : "i"}:${url || ""}`}
      url={url}
      isVideo={isVideo}
      disabled={disabled}
      onReset={onReset}
    />
  );
}

export default function AdminProductsIndexPage() {
  const [data, setData] = useState(DEFAULT_SITE_DATA);
  const [formSettings, setFormSettings] = useState(DEFAULT_SITE_DATA.settings);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const isBusyRef = useRef(false);

  useEffect(() => {
    isBusyRef.current = isUploading || isSaving;
  }, [isUploading, isSaving]);

  useEffect(() => {
    const syncData = () => {
      if (isBusyRef.current) return;
      const loaded = loadSiteData();
      setData(loaded);
      setFormSettings({
        ...DEFAULT_SITE_DATA.settings,
        ...(loaded.settings || {}),
      });
    };

    syncData();
    window.addEventListener("ptvisaindo:data-updated", syncData);
    window.addEventListener("storage", syncData);
    return () => {
      window.removeEventListener("ptvisaindo:data-updated", syncData);
      window.removeEventListener("storage", syncData);
    };
  }, []);

  const val = (key, fallback = "") =>
    formSettings[key] !== undefined ? formSettings[key] : fallback;

  const setField = (key, value) => {
    setFormSettings((prev) => ({ ...prev, [key]: value }));
  };

  function handleDeleteProduct(id) {
    if (!window.confirm("Yakin ingin menghapus produk ini?")) return;
    const latest = loadSiteData();
    const nextProducts = (latest.products || []).filter(
      (p) => String(p.id) !== String(id)
    );
    const updated = { ...latest, products: nextProducts };

    if (!saveSiteData(updated)) {
      emitFlash("error", "Gagal menghapus produk dari browser.");
      return;
    }

    setData(updated);
    emitFlash("success", "Produk berhasil dihapus.");
  }

  async function handleBannerMediaUpload(e) {
    const input = e.target;
    const file = input?.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const result = await uploadAdminMedia(file, {
        maxVideoBytes: 25 * 1024 * 1024,
        maxImageBytes: 8 * 1024 * 1024,
        maxImageWidth: 1600,
        imageQuality: 0.8,
        preferBlobForImages: true,
      });

      setFormSettings((prev) => ({
        ...prev,
        product_banner_image: result.url,
        product_banner_type: result.kind,
      }));
      emitFlash(
        "success",
        result.kind === "video"
          ? "Video banner berhasil diunggah. Klik Simpan Pengaturan untuk menerapkan."
          : result.uploaded
          ? "Gambar banner berhasil diunggah. Klik Simpan Pengaturan untuk menerapkan."
          : result.compressed
          ? "Gambar banner berhasil dikompresi. Klik Simpan Pengaturan untuk menerapkan."
          : "Gambar banner berhasil dimuat. Klik Simpan Pengaturan untuk menerapkan."
      );
    } catch (err) {
      emitFlash("error", err?.message || "Gagal memproses media banner.");
    } finally {
      setIsUploading(false);
      if (input) input.value = "";
    }
  }

  function applyDefaultBannerState() {
    const latest = loadSiteData();
    const updatedSettings = {
      ...DEFAULT_SITE_DATA.settings,
      ...(latest.settings || {}),
      product_banner_image: DEFAULT_BANNER_MEDIA,
      product_banner_type: "image",
    };
    const updated = {
      ...latest,
      settings: updatedSettings,
    };

    if (!saveSiteData(updated)) {
      emitFlash("error", "Gagal mereset banner produk.");
      return false;
    }

    setData(updated);
    setFormSettings(updatedSettings);
    return true;
  }

  function handleResetBanner() {
    if (!window.confirm("Kembalikan banner ke gambar bawaan?")) return;
    if (applyDefaultBannerState()) {
      emitFlash("success", "Banner produk dikembalikan ke gambar bawaan.");
    }
  }

  function handleSavePageContent(e) {
    e.preventDefault();
    setIsSaving(true);

    try {
      const latest = loadSiteData();
      const updatedSettings = {
        ...DEFAULT_SITE_DATA.settings,
        ...(latest.settings || {}),
        ...formSettings,
      };
      const updated = {
        ...latest,
        settings: updatedSettings,
      };

      if (!saveSiteData(updated)) {
        emitFlash(
          "error",
          "Gagal menyimpan pengaturan. Kemungkinan ukuran data melebihi batas localStorage browser."
        );
        return;
      }

      setData(updated);
      setFormSettings(updatedSettings);
      emitFlash("success", "Pengaturan halaman produk berhasil disimpan.");
    } finally {
      setIsSaving(false);
    }
  }

  const products = [...(data.products || [])].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
  );

  const bannerMedia = val("product_banner_image", DEFAULT_BANNER_MEDIA);
  const isBannerVideo =
    isVideoMediaUrl(bannerMedia) || val("product_banner_type") === "video";

  const isCustomBanner =
    bannerMedia !== DEFAULT_BANNER_MEDIA &&
    bannerMedia !== "images/tongkang-1.jpg" &&
    bannerMedia !== "storage/images/tongkang-1.jpg";

  const isBusy = isUploading || isSaving;

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h3 className="mb-1">Kelola Produk</h3>
          <p className="text-muted mb-0">
            Kelola daftar produk, banner (gambar/video), dan konten halaman
            Produk
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link href="/admin/dashboard" className="btn btn-outline-secondary">
            <i className="bi bi-arrow-left" /> Dashboard
          </Link>
          <Link href="/admin/products/create" className="btn btn-primary">
            <i className="bi bi-plus-lg" /> Tambah Produk
          </Link>
        </div>
      </div>

      {/* BAGIAN 1: DAFTAR PRODUK (CRUD) */}
      <div className="card shadow-sm">
        <div className="card-header bg-white fw-semibold d-flex justify-content-between align-items-center">
          <span>
            <i className="bi bi-box-seam me-1 text-primary" /> Daftar Produk PT
            Visa Indo
          </span>
          <span className="badge bg-primary">{products.length} Produk</span>
        </div>
        <div className="card-body table-responsive">
          <table className="table table-bordered table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th width="55">No</th>
                <th width="120">Gambar</th>
                <th>Nama Produk</th>
                <th>Deskripsi</th>
                <th width="85">Urutan</th>
                <th width="105">Status</th>
                <th width="155">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {products.length > 0 ? (
                products.map((product, index) => {
                  const desc1 = product.description || "";
                  const desc2 = product.secondary_description || "";
                  return (
                    <tr key={product.id}>
                      <td>{index + 1}</td>
                      <td>
                        {product.image ? (
                          <img
                            key={product.image}
                            src={product.image}
                            alt={product.title || "Produk"}
                            className="img-thumbnail"
                            style={{
                              width: 90,
                              height: 60,
                              objectFit: "cover",
                            }}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = DEFAULT_BANNER_MEDIA;
                            }}
                          />
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                      <td className="fw-semibold">{product.title}</td>
                      <td>
                        <div className="small">
                          {desc1.length > 100
                            ? `${desc1.slice(0, 100)}...`
                            : desc1}
                        </div>
                        {desc2 && (
                          <div className="small text-muted mt-1">
                            {desc2.length > 100
                              ? `${desc2.slice(0, 100)}...`
                              : desc2}
                          </div>
                        )}
                      </td>
                      <td>{product.sort_order ?? 0}</td>
                      <td>
                        <span
                          className={`badge ${
                            product.is_active !== false
                              ? "bg-success"
                              : "bg-secondary"
                          }`}
                        >
                          {product.is_active !== false ? "Aktif" : "Nonaktif"}
                        </span>
                      </td>
                      <td>
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                          className="btn btn-sm btn-warning me-1"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(product.id)}
                          className="btn btn-sm btn-danger"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="text-center text-muted py-4">
                    Belum ada data produk.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* BAGIAN 2: PENGATURAN BANNER & KONTEN HALAMAN PRODUK */}
      <div className="card shadow-sm mt-4">
        <div className="card-header bg-white fw-semibold d-flex justify-content-between align-items-center">
          <span>
            <i className="bi bi-sliders me-1 text-primary" /> Pengaturan Banner
            (Gambar/Video) &amp; Konten Halaman <code>/products</code>
          </span>
          {isCustomBanner && (
            <button
              type="button"
              onClick={handleResetBanner}
              disabled={isBusy}
              className="btn btn-sm btn-outline-danger"
            >
              <i className="bi bi-arrow-counterclockwise" /> Reset ke Default
            </button>
          )}
        </div>
        <div className="card-body">
          <form onSubmit={handleSavePageContent}>
            <h6 className="fw-bold text-primary mb-3">
              1. Banner Atas (Bisa Gambar atau Video)
            </h6>
            <div className="row g-3 mb-4 align-items-center">
              <div className="col-md-4">
                <BannerMediaPreview
                  url={bannerMedia}
                  isVideo={isBannerVideo}
                  disabled={isBusy}
                  onReset={() => {
                    if (applyDefaultBannerState()) {
                      emitFlash(
                        "success",
                        "Banner dikembalikan ke gambar bawaan karena media gagal dimuat."
                      );
                    }
                  }}
                />
              </div>
              <div className="col-md-8">
                <label htmlFor="banner_media" className="form-label">
                  Ganti Background Banner (Gambar atau Video MP4/WebM/MOV maks.
                  25 MB)
                </label>
                <input
                  type="file"
                  id="banner_media"
                  accept="image/*,video/mp4,video/webm,video/quicktime"
                  disabled={isBusy}
                  className="form-control"
                  onChange={handleBannerMediaUpload}
                />
                <div
                  className="text-muted small text-truncate mt-1"
                  title={bannerMedia}
                >
                  {bannerMedia}
                </div>
                <div className="form-text">
                  Anda bebas mengunggah <strong>foto/gambar</strong> maupun{" "}
                  <strong>video</strong>. Jika video diunggah, video otomatis
                  diputar berulang (autoplay &amp; loop).
                </div>
                {isUploading && (
                  <div className="form-text text-primary">
                    Memproses / mengunggah media banner...
                  </div>
                )}
              </div>
            </div>

            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <label className="form-label">Judul Banner</label>
                <input
                  type="text"
                  className="form-control"
                  value={val("product_banner_title", "Produk Kami")}
                  onChange={(e) =>
                    setField("product_banner_title", e.target.value)
                  }
                />
              </div>
              <div className="col-md-8">
                <label className="form-label">Deskripsi Banner</label>
                <textarea
                  rows={2}
                  className="form-control"
                  value={val(
                    "product_banner_description",
                    "PT Visa Indo membantu kebutuhan pasokan bahan baku industri dengan komunikasi yang jelas dan koordinasi pengiriman yang baik."
                  )}
                  onChange={(e) =>
                    setField("product_banner_description", e.target.value)
                  }
                />
              </div>
            </div>

            <h6 className="fw-bold text-primary mb-3">2. Banner CTA Bawah</h6>
            <div className="row g-3 mb-4">
              <div className="col-md-5">
                <label className="form-label">Judul CTA</label>
                <input
                  type="text"
                  className="form-control"
                  value={val(
                    "product_cta_title",
                    "Butuh Produk dengan Spesifikasi Tertentu?"
                  )}
                  onChange={(e) =>
                    setField("product_cta_title", e.target.value)
                  }
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Deskripsi CTA</label>
                <input
                  type="text"
                  className="form-control"
                  value={val(
                    "product_cta_description",
                    "Sampaikan kebutuhan Anda, tim kami akan menghubungi Anda."
                  )}
                  onChange={(e) =>
                    setField("product_cta_description", e.target.value)
                  }
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Teks Tombol</label>
                <input
                  type="text"
                  className="form-control"
                  value={val("product_cta_btn_text", "Hubungi Kami")}
                  onChange={(e) =>
                    setField("product_cta_btn_text", e.target.value)
                  }
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isBusy}
            >
              <i className="bi bi-check-lg me-1" />{" "}
              {isSaving ? "Menyimpan..." : "Simpan Pengaturan Halaman Produk"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}