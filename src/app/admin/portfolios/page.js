"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  DEFAULT_SITE_DATA,
  loadSiteData,
  saveSiteData,
} from "@/data/siteStore";

const DEFAULT_PORTFOLIO_IMAGE = "/images/tongkang-1.jpg";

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

export default function AdminPortfoliosIndexPage() {
  const [data, setData] = useState(DEFAULT_SITE_DATA);
  const [formSettings, setFormSettings] = useState(DEFAULT_SITE_DATA.settings);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const syncData = () => {
      const loaded = loadSiteData();
      setData(loaded);
      setFormSettings({
        ...DEFAULT_SITE_DATA.settings,
        ...(loaded?.settings || {}),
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

  function handleDeletePortfolio(id) {
    if (!window.confirm("Yakin ingin menghapus data portofolio ini?")) return;
    const latest = loadSiteData();
    const existing = Array.isArray(latest?.portfolios)
      ? latest.portfolios
      : [];
    const nextPortfolios = existing.filter(
      (p) => String(p.id) !== String(id)
    );
    const updated = { ...latest, portfolios: nextPortfolios };

    if (!saveSiteData(updated)) {
      emitFlash("error", "Gagal menghapus data portofolio dari browser.");
      return;
    }

    setData(updated);
    emitFlash("success", "Data portofolio berhasil dihapus.");
  }

  function handleSavePageContent(e) {
    e.preventDefault();
    setIsSaving(true);

    try {
      const latest = loadSiteData();
      const updatedSettings = {
        ...DEFAULT_SITE_DATA.settings,
        ...(latest?.settings || {}),
        ...formSettings,
      };
      const updated = {
        ...latest,
        settings: updatedSettings,
      };

      if (!saveSiteData(updated)) {
        emitFlash(
          "error",
          "Gagal menyimpan pengaturan. Kemungkinan kuota localStorage browser sudah penuh."
        );
        return;
      }

      setData(updated);
      setFormSettings(updatedSettings);
      emitFlash("success", "Pengaturan halaman Portofolio berhasil disimpan.");
    } finally {
      setIsSaving(false);
    }
  }

  const portfolios = [...(data?.portfolios || [])].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
  );

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h3 className="mb-1">Kelola Portofolio</h3>
          <p className="text-muted mb-0">Daftar portofolio PT Visa Indo</p>
        </div>
        <div className="d-flex gap-2">
          <Link href="/admin/dashboard" className="btn btn-outline-secondary">
            <i className="bi bi-arrow-left" /> Dashboard
          </Link>
          <Link href="/admin/portfolios/create" className="btn btn-primary">
            <i className="bi bi-plus-lg" /> Tambah Portofolio
          </Link>
        </div>
      </div>

      {/* TABEL CRUD PORTOFOLIO */}
      <div className="card shadow-sm">
        <div className="card-body table-responsive">
          <table className="table table-bordered table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th width="55">No</th>
                <th width="120">Gambar</th>
                <th>Judul</th>
                <th width="150">Kategori</th>
                <th width="85">Tahun</th>
                <th>Deskripsi</th>
                <th width="85">Urutan</th>
                <th width="105">Status</th>
                <th width="155">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {portfolios.length > 0 ? (
                portfolios.map((portfolio, index) => (
                  <tr key={portfolio.id}>
                    <td>{index + 1}</td>
                    <td>
                      {portfolio.image ? (
                        <img
                          key={portfolio.image}
                          src={portfolio.image}
                          alt={portfolio.title || "Portofolio"}
                          className="img-thumbnail"
                          style={{ width: 90, height: 60, objectFit: "cover" }}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = DEFAULT_PORTFOLIO_IMAGE;
                          }}
                        />
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td className="fw-semibold">{portfolio.title}</td>
                    <td>{portfolio.category || "-"}</td>
                    <td>{portfolio.year || "-"}</td>
                    <td>{portfolio.description}</td>
                    <td>{portfolio.sort_order ?? 0}</td>
                    <td>
                      <span
                        className={`badge ${
                          portfolio.is_active !== false
                            ? "bg-success"
                            : "bg-secondary"
                        }`}
                      >
                        {portfolio.is_active !== false ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td>
                      <Link
                        href={`/admin/portfolios/${portfolio.id}/edit`}
                        className="btn btn-sm btn-warning me-1"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDeletePortfolio(portfolio.id)}
                        className="btn btn-sm btn-danger"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="text-center text-muted py-4">
                    Belum ada data portofolio.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PENGATURAN TEKS & STATISTIK HALAMAN /portofolio */}
      <div className="card shadow-sm mt-4">
        <div className="card-header bg-white fw-semibold">
          <i className="bi bi-sliders me-1 text-primary" /> Pengaturan Teks &amp;
          Statistik Halaman <code>/portofolio</code>
        </div>
        <div className="card-body">
          <form onSubmit={handleSavePageContent}>
            <h6 className="fw-bold text-primary mb-3">
              1. Judul &amp; Deskripsi Halaman
            </h6>
            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <label className="form-label">Eyebrow</label>
                <input
                  type="text"
                  className="form-control"
                  value={val("portfolio_eyebrow", "Portofolio")}
                  onChange={(e) =>
                    setField("portfolio_eyebrow", e.target.value)
                  }
                />
              </div>
              <div className="col-md-8">
                <label className="form-label">Judul Utama</label>
                <input
                  type="text"
                  className="form-control"
                  value={val("portfolio_title", "Rekam Jejak Kegiatan Kami")}
                  onChange={(e) => setField("portfolio_title", e.target.value)}
                />
              </div>
              <div className="col-12">
                <label className="form-label">Deskripsi</label>
                <textarea
                  rows={2}
                  className="form-control"
                  value={val(
                    "portfolio_description",
                    "Sebagian kegiatan dan kerja sama yang menggambarkan komitmen PT Visa Indo dalam perdagangan batu bara."
                  )}
                  onChange={(e) =>
                    setField("portfolio_description", e.target.value)
                  }
                />
              </div>
            </div>

            <h6 className="fw-bold text-primary mb-3">
              2. Statistik Angka (4 Kartu)
            </h6>
            <div className="row g-3 mb-4">
              {[1, 2, 3, 4].map((s) => (
                <div key={s} className="col-md-6">
                  <div className="border rounded p-3 bg-light">
                    <div className="fw-semibold small mb-2">
                      Kartu Statistik {s}
                    </div>
                    <div className="row g-2">
                      <div className="col-6">
                        <label className="form-label small mb-1">
                          Angka Target
                        </label>
                        <input
                          type="number"
                          className="form-control form-control-sm"
                          value={val(`portfolio_stat${s}_target`)}
                          onChange={(e) =>
                            setField(`portfolio_stat${s}_target`, e.target.value)
                          }
                          required
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label small mb-1">
                          Simbol Akhir (+ / %)
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={val(`portfolio_stat${s}_suffix`)}
                          onChange={(e) =>
                            setField(`portfolio_stat${s}_suffix`, e.target.value)
                          }
                        />
                      </div>
                      <div className="col-12">
                        <label className="form-label small mb-1">
                          Label Keterangan
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={val(`portfolio_stat${s}_label`)}
                          onChange={(e) =>
                            setField(`portfolio_stat${s}_label`, e.target.value)
                          }
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <h6 className="fw-bold text-primary mb-3">3. Tombol CTA Bawah</h6>
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="form-label">Teks Tombol</label>
                <input
                  type="text"
                  className="form-control"
                  value={val(
                    "portfolio_cta_btn_text",
                    "Diskusikan Kerja Sama"
                  )}
                  onChange={(e) =>
                    setField("portfolio_cta_btn_text", e.target.value)
                  }
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSaving}
            >
              <i className="bi bi-check-lg me-1" />{" "}
              {isSaving
                ? "Menyimpan..."
                : "Simpan Pengaturan Halaman Portofolio"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}