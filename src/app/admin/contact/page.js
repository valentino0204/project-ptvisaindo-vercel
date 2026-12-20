"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  DEFAULT_SITE_DATA,
  loadSiteData,
  saveSiteData,
} from "@/data/siteStore";
import { isVideoMediaUrl, uploadAdminMedia } from "@/lib/uploadMedia";

const OFFICE_FALLBACK_IMAGES = [
  "/images/office/kantor-pintu.jpg",
  "/images/office/ruang-rapat-1.jpg",
  "/images/office/ruang-rapat-2.jpg",
];

const DEFAULT_HERO_MEDIA = "/images/bg-visa-batubara.png";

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

export default function AdminContactIndexPage() {
  const [data, setData] = useState(DEFAULT_SITE_DATA);
  const [activeTab, setActiveTab] = useState("ct-hero");
  const [formSettings, setFormSettings] = useState(DEFAULT_SITE_DATA.settings);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedMediaLabel, setSelectedMediaLabel] = useState("");

  const videoRef = useRef(null);
  const isBusyRef = useRef(false);

  useEffect(() => {
    isBusyRef.current = isUploading || isSaving;
  }, [isUploading, isSaving]);

  useEffect(() => {
    const syncStore = () => {
      if (isBusyRef.current) return;
      const loaded = loadSiteData();
      setData(loaded);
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

    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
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

      if (key === "contact_hero_media") {
        const tag = result.uploaded ? "uploaded" : "dikompresi";
        setSelectedMediaLabel(`${file.name} (${sizeMb} MB, ${tag})`);
        if (result.kind === "video" && videoRef.current) {
          videoRef.current.load();
        }
      }

      emitFlash(
        "success",
        result.kind === "video"
          ? "Video berhasil diunggah. Klik Simpan untuk menerapkan."
          : "Gambar siap disimpan. Klik Simpan untuk menerapkan."
      );
    } catch (err) {
      emitFlash("error", err?.message || "Gagal memproses media.");
    } finally {
      setIsUploading(false);
      if (input) input.value = "";
    }
  }

  function handleSavePageContent(e) {
    e.preventDefault();
    setIsSaving(true);

    try {
      const latest = loadSiteData();
      const cleanAddress = (formSettings.contact_address || "").trim();
      const cleanEmail = (formSettings.contact_email || "").trim();
      const mapQuery =
        (formSettings.contact_head_map_query || "").trim() || cleanAddress;

      const updatedSettings = {
        ...DEFAULT_SITE_DATA.settings,
        ...(latest.settings || {}),
        ...formSettings,
        contact_address: cleanAddress,
        contact_email: cleanEmail,
        footer_address: cleanAddress,
        footer_email: cleanEmail,
        contact_map_embed: mapQuery
          ? `https://www.google.com/maps?q=${encodeURIComponent(
              mapQuery
            )}&output=embed`
          : "",
        contact_map_link: mapQuery
          ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              mapQuery
            )}`
          : "",
      };

      const updated = {
        ...latest,
        settings: updatedSettings,
      };

      const saved = saveSiteData(updated);
      if (!saved) {
        emitFlash(
          "error",
          "Gagal menyimpan ke browser. Ukuran foto/video kemungkinan melebihi kuota localStorage."
        );
        return;
      }

      setData(updated);
      setFormSettings(updatedSettings);
      emitFlash("success", "Pengaturan halaman Kontak berhasil disimpan.");
    } finally {
      setIsSaving(false);
    }
  }

  function handleDeleteBranch(id) {
    if (!window.confirm("Hapus kantor cabang ini?")) return;
    const latest = loadSiteData();
    const nextBranches = (latest.branches || []).filter((b) => b.id !== id);
    const updated = { ...latest, branches: nextBranches };

    const saved = saveSiteData(updated);
    if (!saved) {
      emitFlash(
        "error",
        "Gagal menghapus kantor cabang dari penyimpanan browser."
      );
      return;
    }

    setData(updated);
    emitFlash("success", "Kantor cabang berhasil dihapus.");
  }

  const heroMedia = val("contact_hero_media", DEFAULT_HERO_MEDIA);
  const isHeroVideo = isVideoMediaUrl(heroMedia);

  const offices = [1, 2, 3].map((num) => ({
    num,
    imgPath: val(
      `contact_office${num}_image`,
      OFFICE_FALLBACK_IMAGES[num - 1]
    ),
  }));

  const branches = [...(data.branches || [])].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
  );

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h3 className="mb-1">Kelola Halaman Kontak</h3>
          <p className="text-muted mb-0">
            Atur hero banner (foto/video), galeri fasilitas kantor, info kantor
            pusat, dan daftar kantor cabang
          </p>
        </div>
        <Link href="/admin/contact/branches/create" className="btn btn-primary">
          <i className="bi bi-plus-lg me-1" /> Tambah Kantor Cabang
        </Link>
      </div>

      {/* FORM PENGATURAN HALAMAN KONTAK */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <form onSubmit={handleSavePageContent}>
            <ul className="nav nav-tabs mb-3" role="tablist">
              {[
                { id: "ct-hero", label: "1. Hero Banner (Foto / Video)" },
                { id: "ct-gallery", label: "2. Fasilitas Kantor (3 Foto)" },
                { id: "ct-head", label: "3. Info Kantor Pusat & Peta" },
              ].map((tab) => (
                <li className="nav-item" key={tab.id}>
                  <button
                    type="button"
                    className={`nav-link ${activeTab === tab.id ? "active" : ""}`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                </li>
              ))}
            </ul>

            {/* TAB 1: HERO BANNER */}
            {activeTab === "ct-hero" && (
              <div className="row g-3 align-items-center mb-3">
                <div className="col-md-4">
                  <div className="border rounded p-2 bg-light">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="small fw-semibold">Preview Hero</span>
                      <span
                        className={`badge ${
                          isHeroVideo ? "bg-danger" : "bg-primary"
                        }`}
                      >
                        {isHeroVideo ? "Video" : "Gambar"}
                      </span>
                    </div>
                    {isHeroVideo ? (
                      <video
                        ref={videoRef}
                        key={
                          heroMedia.startsWith("data:")
                            ? heroMedia.slice(0, 64)
                            : heroMedia
                        }
                        src={heroMedia}
                        poster={DEFAULT_HERO_MEDIA}
                        autoPlay
                        muted
                        loop
                        playsInline
                        controls
                        onLoadedData={() => {
                          videoRef.current?.play().catch(() => {});
                        }}
                        onError={() =>
                          emitFlash(
                            "error",
                            "Video gagal dimuat di browser. Pastikan format MP4 (H.264) valid atau gunakan URL/storage eksternal."
                          )
                        }
                        className="w-100 rounded"
                        style={{ height: 140, objectFit: "cover" }}
                      />
                    ) : (
                      <img
                        key={heroMedia}
                        src={heroMedia}
                        alt="Hero Kontak"
                        className="w-100 rounded"
                        style={{ height: 140, objectFit: "cover" }}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = DEFAULT_HERO_MEDIA;
                        }}
                      />
                    )}
                    <div
                      className="small text-muted mt-1 text-truncate"
                      title={heroMedia}
                    >
                      {heroMedia}
                    </div>
                    {selectedMediaLabel && (
                      <div className="small text-muted mt-1 text-truncate">
                        Dipilih: {selectedMediaLabel}
                      </div>
                    )}
                  </div>
                </div>
                <div className="col-md-8">
                  <label htmlFor="hero_media" className="form-label fw-semibold">
                    Ganti Background Hero (Foto JPG/PNG/WebP atau Video MP4/WebM)
                  </label>
                  <input
                    type="file"
                    id="hero_media"
                    accept="image/*,video/mp4,video/webm,video/quicktime"
                    disabled={isUploading || isSaving}
                    className="form-control mb-2"
                    onChange={(e) =>
                      handleMediaUpload(e, "contact_hero_media", {
                        maxVideoBytes: 25 * 1024 * 1024,
                      })
                    }
                  />
                  {isUploading && (
                    <div className="small text-primary mb-2">
                      Memproses / mengunggah media...
                    </div>
                  )}

                  <div className="d-flex gap-2 mb-3">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Atau URL / path video & gambar (mis. /videos/coal-barge-bg-1.mp4)"
                      value={val("contact_hero_media")}
                      onChange={(e) => {
                        setSelectedMediaLabel("");
                        setField("contact_hero_media", e.target.value);
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary text-nowrap"
                      onClick={() => {
                        setSelectedMediaLabel("");
                        setField("contact_hero_media", DEFAULT_HERO_MEDIA);
                      }}
                    >
                      Reset Default
                    </button>
                  </div>

                  <div className="row g-2">
                    <div className="col-md-4">
                      <label className="form-label">Eyebrow Hero</label>
                      <input
                        type="text"
                        className="form-control"
                        value={val("contact_hero_eyebrow")}
                        onChange={(e) =>
                          setField("contact_hero_eyebrow", e.target.value)
                        }
                      />
                    </div>
                    <div className="col-md-8">
                      <label className="form-label">Judul Hero</label>
                      <input
                        type="text"
                        className="form-control"
                        value={val("contact_hero_title")}
                        onChange={(e) =>
                          setField("contact_hero_title", e.target.value)
                        }
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Deskripsi Hero</label>
                      <textarea
                        rows={2}
                        className="form-control"
                        value={val("contact_hero_desc")}
                        onChange={(e) =>
                          setField("contact_hero_desc", e.target.value)
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: GALERI 3 FOTO FASILITAS KANTOR */}
            {activeTab === "ct-gallery" && (
              <div>
                <div className="row g-3 mb-3">
                  <div className="col-md-4">
                    <label className="form-label">Eyebrow Galeri</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val("contact_gallery_eyebrow")}
                      onChange={(e) =>
                        setField("contact_gallery_eyebrow", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-8">
                    <label className="form-label">Judul Section Galeri</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val("contact_gallery_title")}
                      onChange={(e) =>
                        setField("contact_gallery_title", e.target.value)
                      }
                    />
                  </div>
                </div>

                <div className="row g-3">
                  {offices.map(({ num, imgPath }) => (
                    <div key={num} className="col-md-4">
                      <div className="border rounded p-2 bg-light h-100">
                        <img
                          key={imgPath}
                          src={imgPath}
                          alt={`Kantor ${num}`}
                          className="w-100 rounded mb-2"
                          style={{ height: 130, objectFit: "cover" }}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src =
                              OFFICE_FALLBACK_IMAGES[num - 1];
                          }}
                        />
                        <div className="mb-2">
                          <label className="form-label small mb-1">
                            Ganti Foto {num}
                          </label>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={isUploading || isSaving}
                            className="form-control form-control-sm"
                            onChange={(e) =>
                              handleMediaUpload(e, `contact_office${num}_image`, {
                                maxImageBytes: 8 * 1024 * 1024,
                              })
                            }
                          />
                        </div>
                        <div className="mb-2">
                          <label className="form-label small mb-1">
                            Judul Kartu {num}
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            value={val(`contact_office${num}_title`)}
                            onChange={(e) =>
                              setField(
                                `contact_office${num}_title`,
                                e.target.value
                              )
                            }
                          />
                        </div>
                        <div>
                          <label className="form-label small mb-1">
                            Keterangan {num}
                          </label>
                          <textarea
                            rows={2}
                            className="form-control form-control-sm"
                            value={val(`contact_office${num}_desc`)}
                            onChange={(e) =>
                              setField(
                                `contact_office${num}_desc`,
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

            {/* TAB 3: INFO KANTOR PUSAT & PETA */}
            {activeTab === "ct-head" && (
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Kota Kantor Pusat</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val("contact_head_city")}
                    onChange={(e) =>
                      setField("contact_head_city", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Email Utama Kantor Pusat</label>
                  <input
                    type="email"
                    className="form-control"
                    value={val("contact_email")}
                    onChange={(e) => setField("contact_email", e.target.value)}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">No. Telepon (Tampilan)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val("contact_head_phone_display")}
                    onChange={(e) =>
                      setField("contact_head_phone_display", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">No. Telepon (Link tel:)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val("contact_head_phone_link")}
                    onChange={(e) =>
                      setField("contact_head_phone_link", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-8">
                  <label className="form-label">
                    Kata Kunci Lokasi Google Maps (opsional)
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Kosongkan untuk memakai alamat lengkap"
                    value={val("contact_head_map_query")}
                    onChange={(e) =>
                      setField("contact_head_map_query", e.target.value)
                    }
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">
                    Alamat Lengkap Kantor Pusat
                  </label>
                  <textarea
                    rows={2}
                    className="form-control"
                    value={val("contact_address")}
                    onChange={(e) =>
                      setField("contact_address", e.target.value)
                    }
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label">Eyebrow Jaringan Cabang</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val("contact_branches_eyebrow")}
                    onChange={(e) =>
                      setField("contact_branches_eyebrow", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Judul Jaringan Cabang</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val("contact_branches_title")}
                    onChange={(e) =>
                      setField("contact_branches_title", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">
                    Background Section Cabang (Peta Dunia)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={isUploading || isSaving}
                    className="form-control"
                    onChange={(e) =>
                      handleMediaUpload(e, "contact_branches_bg", {
                        maxImageBytes: 8 * 1024 * 1024,
                      })
                    }
                  />
                </div>
              </div>
            )}

            <div className="mt-4 pt-3 border-top">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSaving || isUploading}
              >
                <i className="bi bi-check-lg me-1" />
                {isSaving
                  ? "Menyimpan..."
                  : "Simpan Pengaturan Halaman Kontak"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* DAFTAR KANTOR CABANG */}
      <div className="card shadow-sm">
        <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Daftar Kantor Cabang</h5>
          <span className="badge bg-secondary">{branches.length} Cabang</span>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th width="60">Urutan</th>
                <th>Nama &amp; Kota</th>
                <th>Email Tujuan Form</th>
                <th>Telepon</th>
                <th>Status</th>
                <th width="150" className="text-end">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {branches.length > 0 ? (
                branches.map((branch) => (
                  <tr key={branch.id}>
                    <td>{branch.sort_order ?? 0}</td>
                    <td>
                      <div className="fw-semibold">{branch.name}</div>
                      <small className="text-muted">
                        {branch.city} —{" "}
                        {(branch.address || "").length > 60
                          ? `${branch.address.slice(0, 60)}...`
                          : branch.address}
                      </small>
                    </td>
                    <td>{branch.email || "-"}</td>
                    <td>{branch.phone_display || branch.phone || "-"}</td>
                    <td>
                      <span
                        className={`badge ${
                          branch.is_active !== false
                            ? "bg-success"
                            : "bg-secondary"
                        }`}
                      >
                        {branch.is_active !== false ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="text-end">
                      <Link
                        href={`/admin/contact/branches/${branch.id}/edit`}
                        className="btn btn-sm btn-outline-primary me-1"
                      >
                        <i className="bi bi-pencil" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDeleteBranch(branch.id)}
                        className="btn btn-sm btn-outline-danger"
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-4 text-muted">
                    Belum ada data kantor cabang.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}