"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  DEFAULT_SITE_DATA,
  loadSiteData,
  saveSiteData,
} from "@/data/siteStore";
import { isVideoMediaUrl, uploadAdminMedia } from "@/lib/uploadMedia";

const DEFAULT_HERO_VIDEO = "/videos/coal-barge-bg-2.mp4";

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

function normalizeIconClass(rawIcon) {
  const clean = String(rawIcon || "").trim();
  if (!clean) return "";
  const match = clean.match(/bi-[a-z0-9-]+/i);
  return match ? match[0].toLowerCase() : "";
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export default function AdminServicesIndexPage() {
  const [data, setData] = useState(DEFAULT_SITE_DATA);
  const [formSettings, setFormSettings] = useState(DEFAULT_SITE_DATA.settings);
  const [activeTab, setActiveTab] = useState("tab-hero");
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

  function handleDeleteService(id) {
    if (!window.confirm("Yakin ingin menghapus layanan ini?")) return;
    const latest = loadSiteData();
    const nextServices = (latest.services || []).filter(
      (s) => String(s.id) !== String(id)
    );
    const updated = { ...latest, services: nextServices };

    if (!saveSiteData(updated)) {
      emitFlash("error", "Gagal menghapus layanan dari browser.");
      return;
    }

    setData(updated);
    emitFlash("success", "Layanan berhasil dihapus.");
  }

  async function handleHeroVideoUpload(e) {
    const input = e.target;
    const file = input?.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const result = await uploadAdminMedia(file, {
        maxVideoBytes: 25 * 1024 * 1024,
      });
      if (result.kind !== "video") {
        throw new Error("Pilih file video (MP4, WebM, atau MOV).");
      }
      setField("services_hero_video", result.url);
      emitFlash(
        "success",
        "Video background berhasil diunggah. Klik Simpan Semua Konten untuk menerapkan."
      );
    } catch (err) {
      emitFlash("error", err?.message || "Gagal memproses video background.");
    } finally {
      setIsUploading(false);
      if (input) input.value = "";
    }
  }

  function handleResetHeroVideo() {
    if (!window.confirm("Kembalikan video background ke video bawaan?")) return;
    const latest = loadSiteData();
    const updatedSettings = {
      ...DEFAULT_SITE_DATA.settings,
      ...(latest.settings || {}),
      services_hero_video: DEFAULT_HERO_VIDEO,
    };
    const updated = {
      ...latest,
      settings: updatedSettings,
    };

    if (!saveSiteData(updated)) {
      emitFlash("error", "Gagal mereset video background.");
      return;
    }

    setData(updated);
    setFormSettings(updatedSettings);
    emitFlash("success", "Video background dikembalikan ke video bawaan.");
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
          "Gagal menyimpan pengaturan. Kemungkinan ukuran video melebihi batas localStorage browser."
        );
        return;
      }

      setData(updated);
      setFormSettings(updatedSettings);
      emitFlash(
        "success",
        "Semua konten & video halaman Layanan berhasil disimpan."
      );
    } finally {
      setIsSaving(false);
    }
  }

  function handlePrintReport() {
    const servicesList = [...(data.services || [])].sort(
      (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
    );
    const printedAt = new Date().toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const rowsHtml =
      servicesList.length > 0
        ? servicesList
            .map(
              (s, idx) => `
              <tr>
                <td style="text-align:center;">${idx + 1}</td>
                <td><strong>${escapeHtml(s.title)}</strong></td>
                <td>${escapeHtml(s.description)}</td>
                <td style="text-align:center;">${s.sort_order ?? 0}</td>
                <td style="text-align:center;">${
                  s.is_active !== false ? "Aktif" : "Nonaktif"
                }</td>
              </tr>`
            )
            .join("")
        : `<tr><td colspan="5" style="text-align:center;">Belum ada data layanan.</td></tr>`;

    const win = window.open("", "_blank", "width=850,height=650");
    if (!win) {
      emitFlash(
        "error",
        "Jendela cetak diblokir browser. Izinkan pop-up untuk mencetak laporan."
      );
      return;
    }

    win.document.write(`
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <title>Laporan Data Layanan - PT Visa Indo</title>
        <style>
          body { font-family: sans-serif; font-size: 12px; color: #222; padding: 16px; }
          .header { text-align: center; border-bottom: 2px solid #1e3a8a; padding-bottom: 10px; margin-bottom: 18px; }
          .header h2 { margin: 0; color: #1e3a8a; font-size: 18px; }
          .header p { margin: 4px 0 0; font-size: 11px; color: #555; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th, td { border: 1px solid #ccc; padding: 8px; text-align: left; vertical-align: top; }
          th { background-color: #1e3a8a; color: #fff; }
          tr:nth-child(even) { background-color: #f8fafc; }
          .footer { margin-top: 20px; text-align: right; font-size: 11px; color: #555; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>PT VISA INDO</h2>
          <p>Laporan Daftar Layanan Perusahaan</p>
        </div>
        <table>
          <thead>
            <tr>
              <th style="width:35px;text-align:center;">No</th>
              <th style="width:170px;">Nama Layanan</th>
              <th>Deskripsi</th>
              <th style="width:55px;text-align:center;">Urutan</th>
              <th style="width:75px;text-align:center;">Status</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
        <div class="footer">
          Total Layanan: ${servicesList.length} | Dicetak pada: ${printedAt} WIB
        </div>
        <script>window.onload = function() { window.print(); };<\/script>
      </body>
      </html>
    `);
    win.document.close();
  }

  const services = [...(data.services || [])].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
  );
  const heroVideo = val("services_hero_video", DEFAULT_HERO_VIDEO);
  const isCustomVideo = heroVideo !== DEFAULT_HERO_VIDEO;
  const heroIsPlayable = isVideoMediaUrl(heroVideo);

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h3 className="mb-1">Kelola Layanan</h3>
          <p className="text-muted mb-0">
            Kelola daftar layanan utama, video background, dan seluruh konten
            halaman Layanan
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Link href="/admin/dashboard" className="btn btn-outline-secondary">
            <i className="bi bi-arrow-left" /> Dashboard
          </Link>
          <button
            type="button"
            onClick={handlePrintReport}
            className="btn btn-danger"
          >
            <i className="bi bi-file-earmark-pdf" /> Cetak Report PDF
          </button>
          <Link href="/admin/services/create" className="btn btn-primary">
            <i className="bi bi-plus-lg" /> Tambah Layanan
          </Link>
        </div>
      </div>

      {/* BAGIAN 1: CRUD DAFTAR LAYANAN UTAMA */}
      <div className="card shadow-sm mb-4">
        <div className="card-header bg-white fw-semibold d-flex justify-content-between align-items-center">
          <span>
            <i className="bi bi-briefcase me-1 text-primary" /> Daftar Kartu
            &quot;Layanan Utama Kami&quot;
          </span>
          <span className="badge bg-primary">{services.length} Layanan</span>
        </div>
        <div className="card-body table-responsive">
          <table className="table table-bordered table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th width="55">No</th>
                <th width="80" className="text-center">
                  Ikon
                </th>
                <th>Nama Layanan</th>
                <th>Deskripsi</th>
                <th width="85">Urutan</th>
                <th width="105">Status</th>
                <th width="155">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {services.length > 0 ? (
                services.map((service, index) => {
                  const iconClass = normalizeIconClass(service.icon);
                  return (
                    <tr key={service.id}>
                      <td>{index + 1}</td>
                      <td className="text-center fs-5 text-primary">
                        {iconClass ? (
                          <i className={`bi ${iconClass}`} />
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                      <td className="fw-semibold">{service.title}</td>
                      <td>{service.description}</td>
                      <td>{service.sort_order ?? 0}</td>
                      <td>
                        <span
                          className={`badge ${
                            service.is_active !== false
                              ? "bg-success"
                              : "bg-secondary"
                          }`}
                        >
                          {service.is_active !== false ? "Aktif" : "Nonaktif"}
                        </span>
                      </td>
                      <td>
                        <Link
                          href={`/admin/services/${service.id}/edit`}
                          className="btn btn-sm btn-warning me-1"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteService(service.id)}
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
                    Belum ada data layanan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* BAGIAN 2: PENGATURAN VIDEO & KONTEN HALAMAN /layanan */}
      <div className="card shadow-sm">
        <div className="card-header bg-white fw-semibold d-flex justify-content-between align-items-center">
          <span>
            <i className="bi bi-sliders me-1 text-primary" /> Pengaturan Video
            &amp; Seluruh Konten Halaman <code>/layanan</code>
          </span>
          {isCustomVideo && (
            <button
              type="button"
              onClick={handleResetHeroVideo}
              disabled={isUploading || isSaving}
              className="btn btn-sm btn-outline-danger"
            >
              <i className="bi bi-arrow-counterclockwise" /> Reset ke Video
              Default
            </button>
          )}
        </div>
        <div className="card-body">
          <form onSubmit={handleSavePageContent}>
            <ul className="nav nav-tabs mb-3" role="tablist">
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link ${
                    activeTab === "tab-hero" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("tab-hero")}
                >
                  1. Hero &amp; Video
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link ${
                    activeTab === "tab-intro" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("tab-intro")}
                >
                  2. Pengantar &amp; Mitra
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link ${
                    activeTab === "tab-heading" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("tab-heading")}
                >
                  3. Judul Layanan Utama
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link ${
                    activeTab === "tab-process" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("tab-process")}
                >
                  4. Proses Kerja Sama (4 Tahap)
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link ${
                    activeTab === "tab-cta" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("tab-cta")}
                >
                  5. Banner CTA Bawah
                </button>
              </li>
            </ul>

            {/* TAB 1: HERO & VIDEO */}
            {activeTab === "tab-hero" && (
              <div>
                <div className="row g-3 mb-3 align-items-center">
                  <div className="col-md-4">
                    <video
                      key={heroVideo}
                      src={heroIsPlayable ? heroVideo : DEFAULT_HERO_VIDEO}
                      autoPlay
                      muted
                      loop
                      playsInline
                      controls
                      className="w-100 rounded border"
                      style={{ height: 150, objectFit: "cover" }}
                    />
                  </div>
                  <div className="col-md-8">
                    <label htmlFor="hero_video" className="form-label">
                      Ganti Video Background Hero (MP4 / WebM / MOV maks. 25 MB)
                    </label>
                    <input
                      type="file"
                      id="hero_video"
                      accept="video/mp4,video/webm,video/quicktime"
                      disabled={isUploading || isSaving}
                      className="form-control"
                      onChange={handleHeroVideoUpload}
                    />
                    <div
                      className="text-muted small text-truncate mt-1"
                      title={heroVideo}
                    >
                      {heroVideo}
                    </div>
                    <div className="form-text">
                      Kosongkan jika tidak ingin mengganti video saat ini. Video
                      otomatis berputar terus (autoplay &amp; loop).
                    </div>
                    {isUploading && (
                      <div className="form-text text-primary">
                        Memproses / mengunggah video background...
                      </div>
                    )}
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-4">
                    <label className="form-label">Eyebrow Hero</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val(
                        "services_hero_eyebrow",
                        "Layanan Perusahaan"
                      )}
                      onChange={(e) =>
                        setField("services_hero_eyebrow", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-8">
                    <label className="form-label">Judul Utama Hero</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val(
                        "services_hero_title",
                        "Solusi Perdagangan Batu Bara"
                      )}
                      onChange={(e) =>
                        setField("services_hero_title", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Deskripsi Hero</label>
                    <textarea
                      rows={2}
                      className="form-control"
                      value={val("services_hero_description")}
                      onChange={(e) =>
                        setField("services_hero_description", e.target.value)
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: PENGANTAR & MITRA */}
            {activeTab === "tab-intro" && (
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Eyebrow</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val(
                      "services_intro_eyebrow",
                      "Apa yang Kami Kerjakan?"
                    )}
                    onChange={(e) =>
                      setField("services_intro_eyebrow", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-8">
                  <label className="form-label">Judul Section</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val(
                      "services_intro_title",
                      "Mendukung Kebutuhan Bisnis Anda"
                    )}
                    onChange={(e) =>
                      setField("services_intro_title", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Paragraf 1</label>
                  <textarea
                    rows={4}
                    className="form-control"
                    value={val("services_intro_p1")}
                    onChange={(e) =>
                      setField("services_intro_p1", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Paragraf 2</label>
                  <textarea
                    rows={4}
                    className="form-control"
                    value={val("services_intro_p2")}
                    onChange={(e) =>
                      setField("services_intro_p2", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Teks Tombol</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val(
                      "services_intro_btn_text",
                      "Konsultasikan Kebutuhan"
                    )}
                    onChange={(e) =>
                      setField("services_intro_btn_text", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">
                    Ikon Panel Kanan (Bootstrap Icon)
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={val("services_panel_icon", "bi-building-check")}
                    onChange={(e) =>
                      setField("services_panel_icon", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Judul Panel Kanan</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val("services_panel_title", "Mitra Bisnis Anda")}
                    onChange={(e) =>
                      setField("services_panel_title", e.target.value)
                    }
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">Deskripsi Panel Kanan</label>
                  <textarea
                    rows={2}
                    className="form-control"
                    value={val("services_panel_description")}
                    onChange={(e) =>
                      setField("services_panel_description", e.target.value)
                    }
                  />
                </div>
              </div>
            )}

            {/* TAB 3: JUDUL LAYANAN UTAMA */}
            {activeTab === "tab-heading" && (
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Eyebrow</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val("services_list_eyebrow", "Lingkup Layanan")}
                    onChange={(e) =>
                      setField("services_list_eyebrow", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-8">
                  <label className="form-label">Judul Section</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val("services_list_title", "Layanan Utama Kami")}
                    onChange={(e) =>
                      setField("services_list_title", e.target.value)
                    }
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">Subjudul / Deskripsi</label>
                  <textarea
                    rows={2}
                    className="form-control"
                    value={val("services_list_description")}
                    onChange={(e) =>
                      setField("services_list_description", e.target.value)
                    }
                  />
                </div>
              </div>
            )}

            {/* TAB 4: PROSES KERJA SAMA (4 TAHAP) */}
            {activeTab === "tab-process" && (
              <div>
                <div className="row g-3 mb-3">
                  <div className="col-md-4">
                    <label className="form-label">Eyebrow</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val(
                        "services_process_eyebrow",
                        "Proses Kerja Sama"
                      )}
                      onChange={(e) =>
                        setField("services_process_eyebrow", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-8">
                    <label className="form-label">Judul Section</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val(
                        "services_process_title",
                        "Bagaimana Kami Bekerja?"
                      )}
                      onChange={(e) =>
                        setField("services_process_title", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Deskripsi Section</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val("services_process_description")}
                      onChange={(e) =>
                        setField("services_process_description", e.target.value)
                      }
                    />
                  </div>
                </div>

                <div className="row g-3">
                  {[1, 2, 3, 4].map((step) => (
                    <div key={step} className="col-md-6">
                      <div className="border rounded p-3 bg-light">
                        <h6 className="fw-bold mb-2">Tahap {step}</h6>
                        <div className="mb-2">
                          <label className="form-label small mb-1">
                            Ikon (Bootstrap Icon)
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            value={val(`services_step${step}_icon`)}
                            onChange={(e) =>
                              setField(
                                `services_step${step}_icon`,
                                e.target.value
                              )
                            }
                          />
                        </div>
                        <div className="mb-2">
                          <label className="form-label small mb-1">
                            Judul Tahap
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            value={val(`services_step${step}_title`)}
                            onChange={(e) =>
                              setField(
                                `services_step${step}_title`,
                                e.target.value
                              )
                            }
                          />
                        </div>
                        <div>
                          <label className="form-label small mb-1">
                            Deskripsi Tahap
                          </label>
                          <textarea
                            rows={2}
                            className="form-control form-control-sm"
                            value={val(`services_step${step}_desc`)}
                            onChange={(e) =>
                              setField(
                                `services_step${step}_desc`,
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

            {/* TAB 5: BANNER CTA BAWAH */}
            {activeTab === "tab-cta" && (
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Eyebrow CTA</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val("services_cta_eyebrow", "Hubungi Kami")}
                    onChange={(e) =>
                      setField("services_cta_eyebrow", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-8">
                  <label className="form-label">Judul CTA</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val(
                      "services_cta_title",
                      "Punya Kebutuhan Perdagangan Batu Bara?"
                    )}
                    onChange={(e) =>
                      setField("services_cta_title", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-8">
                  <label className="form-label">Deskripsi CTA</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val("services_cta_description")}
                    onChange={(e) =>
                      setField("services_cta_description", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Teks Tombol CTA</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val(
                      "services_cta_btn_text",
                      "Hubungi PT Visa Indo"
                    )}
                    onChange={(e) =>
                      setField("services_cta_btn_text", e.target.value)
                    }
                  />
                </div>
              </div>
            )}

            <div className="mt-4 pt-3 border-top">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isUploading || isSaving}
              >
                <i className="bi bi-check-lg me-1" />{" "}
                {isSaving
                  ? "Menyimpan..."
                  : "Simpan Semua Konten & Video Layanan"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}