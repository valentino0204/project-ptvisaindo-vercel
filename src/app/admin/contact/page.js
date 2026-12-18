"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  DEFAULT_SITE_DATA,
  loadSiteData,
  saveSiteData,
} from "@/data/siteStore";

export default function AdminContactIndexPage() {
  const [data, setData] = useState(DEFAULT_SITE_DATA);
  const [activeTab, setActiveTab] = useState("ct-hero");
  const [formSettings, setFormSettings] = useState(DEFAULT_SITE_DATA.settings);

  useEffect(() => {
    const loaded = loadSiteData();
    setData(loaded);
    setFormSettings({
      ...DEFAULT_SITE_DATA.settings,
      ...(loaded.settings || {}),
    });
  }, []);

  const val = (key, fallback = "") =>
    formSettings[key] !== undefined ? formSettings[key] : fallback;

  const setField = (key, value) => {
    setFormSettings((prev) => ({ ...prev, [key]: value }));
  };

  function handleMediaUpload(e, key, maxBytes) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > maxBytes) {
      alert(
        `Ukuran file terlalu besar (${Math.round(
          maxBytes / (1024 * 1024)
        )} MB maks untuk penyimpanan browser).`
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setField(key, reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSavePageContent(e) {
    e.preventDefault();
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

    if (saveSiteData(updated)) {
      setData(updated);
      setFormSettings(updatedSettings);
      window.dispatchEvent(
        new CustomEvent("ptvisaindo:flash-success", {
          detail: "Pengaturan halaman Kontak berhasil disimpan.",
        })
      );
    }
  }

  function handleDeleteBranch(id) {
    if (!window.confirm("Hapus kantor cabang ini?")) return;
    const latest = loadSiteData();
    const nextBranches = (latest.branches || []).filter((b) => b.id !== id);
    const updated = { ...latest, branches: nextBranches };
    if (saveSiteData(updated)) {
      setData(updated);
      window.dispatchEvent(
        new CustomEvent("ptvisaindo:flash-success", {
          detail: "Kantor cabang berhasil dihapus.",
        })
      );
    }
  }

  const heroMedia = val("contact_hero_media", "/images/bg-visa-batubara.png");
  const isHeroVideo =
    /\.(mp4|webm|mov)$/i.test(heroMedia) ||
    heroMedia.startsWith("data:video/");

  const offices = [1, 2, 3].map((num) => ({
    num,
    imgPath: val(
      `contact_office${num}_image`,
      [
        "/images/office/kantor-pintu.jpg",
        "/images/office/kantor-ruang-kerja.jpg",
        "/images/office/kantor-meeting.jpg",
      ][num - 1]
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
        <Link
          href="/admin/contact/branches/create"
          className="btn btn-primary"
        >
          <i className="bi bi-plus-lg me-1" /> Tambah Kantor Cabang
        </Link>
      </div>

      {/* FORM PENGATURAN HALAMAN KONTAK */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <form onSubmit={handleSavePageContent}>
            <ul className="nav nav-tabs mb-3" role="tablist">
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link ${
                    activeTab === "ct-hero" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("ct-hero")}
                >
                  1. Hero Banner (Foto / Video)
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link ${
                    activeTab === "ct-gallery" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("ct-gallery")}
                >
                  2. Fasilitas Kantor (3 Foto)
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link ${
                    activeTab === "ct-head" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("ct-head")}
                >
                  3. Info Kantor Pusat &amp; Peta
                </button>
              </li>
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
                        src={heroMedia}
                        autoPlay
                        muted
                        loop
                        playsInline
                        className="w-100 rounded"
                        style={{ height: 140, objectFit: "cover" }}
                      />
                    ) : (
                      <img
                        src={heroMedia}
                        alt="Hero Kontak"
                        className="w-100 rounded"
                        style={{ height: 140, objectFit: "cover" }}
                      />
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
                    className="form-control mb-3"
                    onChange={(e) =>
                      handleMediaUpload(
                        e,
                        "contact_hero_media",
                        5 * 1024 * 1024
                      )
                    }
                  />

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
                          src={imgPath}
                          alt={`Kantor ${num}`}
                          className="w-100 rounded mb-2"
                          style={{ height: 130, objectFit: "cover" }}
                        />
                        <div className="mb-2">
                          <label className="form-label small mb-1">
                            Ganti Foto {num}
                          </label>
                          <input
                            type="file"
                            accept="image/*"
                            className="form-control form-control-sm"
                            onChange={(e) =>
                              handleMediaUpload(
                                e,
                                `contact_office${num}_image`,
                                2 * 1024 * 1024
                              )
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
                    className="form-control"
                    onChange={(e) =>
                      handleMediaUpload(
                        e,
                        "contact_branches_bg",
                        2 * 1024 * 1024
                      )
                    }
                  />
                </div>
              </div>
            )}

            <div className="mt-4 pt-3 border-top">
              <button type="submit" className="btn btn-primary">
                <i className="bi bi-check-lg me-1" /> Simpan Pengaturan Halaman
                Kontak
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