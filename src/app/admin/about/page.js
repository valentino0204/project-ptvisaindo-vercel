"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DEFAULT_SITE_DATA, loadSiteData, saveSiteData } from "@/data/siteStore";

function emitFlash(type, message) {
  window.dispatchEvent(
    new CustomEvent(
      type === "error"
        ? "ptvisaindo:flash-error"
        : "ptvisaindo:flash-success",
      { detail: message }
    )
  );
}

export default function AdminAboutIndexPage() {
  const [activeTab, setActiveTab] = useState("ab-header");
  const [isSaving, setIsSaving] = useState(false);
  const [formSettings, setFormSettings] = useState(() => {
    const current = loadSiteData();
    return {
      ...DEFAULT_SITE_DATA.settings,
      ...(current?.settings || {}),
    };
  });

  useEffect(() => {
    const syncFromStore = () => {
      const current = loadSiteData();
      setFormSettings({
        ...DEFAULT_SITE_DATA.settings,
        ...(current?.settings || {}),
      });
    };

    window.addEventListener("storage", syncFromStore);
    window.addEventListener("ptvisaindo:data-updated", syncFromStore);
    return () => {
      window.removeEventListener("storage", syncFromStore);
      window.removeEventListener("ptvisaindo:data-updated", syncFromStore);
    };
  }, []);

  const val = (key, fallback = "") =>
    formSettings[key] !== undefined ? formSettings[key] : fallback;

  const setField = (key, value) => {
    setFormSettings((prev) => ({ ...prev, [key]: value }));
  };

  function handleSubmit(e) {
    e.preventDefault();
    setIsSaving(true);

    try {
      const latest = loadSiteData();
      const normalizedSettings = {
        ...DEFAULT_SITE_DATA.settings,
        ...(latest?.settings || {}),
        ...formSettings,
      };

      const updated = {
        ...latest,
        settings: normalizedSettings,
      };

      const ok = saveSiteData(updated);
      if (ok) {
        setFormSettings(normalizedSettings);
        emitFlash("success", "Perubahan halaman Tentang Kami berhasil disimpan.");
      } else {
        emitFlash("error", "Gagal menyimpan perubahan halaman Tentang Kami.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h3 className="mb-1">Kelola Halaman Tentang Kami</h3>
          <p className="text-muted mb-0">
            Edit profil perusahaan, 4 keunggulan, visi &amp; misi, serta
            jaringan kantor di <code>/tentang-kami</code>
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link href="/admin/about/create" className="btn btn-success btn-sm">
            <i className="bi bi-plus-lg me-1" /> Tambah Bagian
          </Link>
          <Link href="/admin/about/edit" className="btn btn-outline-primary btn-sm">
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
                    activeTab === "ab-header" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("ab-header")}
                >
                  1. Header &amp; Profil
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link ${
                    activeTab === "ab-features" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("ab-features")}
                >
                  2. 4 Kartu Keunggulan
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link ${
                    activeTab === "ab-vision" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("ab-vision")}
                >
                  3. Visi &amp; Misi
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link ${
                    activeTab === "ab-offices" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("ab-offices")}
                >
                  4. Kantor Pusat &amp; Cabang
                </button>
              </li>
            </ul>

            {/* TAB 1: HEADER & PROFIL */}
            {activeTab === "ab-header" && (
              <div>
                <h6 className="fw-bold text-primary mb-3">Header Halaman</h6>
                <div className="row g-3 mb-4">
                  <div className="col-md-4">
                    <label className="form-label">Eyebrow</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val("about_header_eyebrow", "Tentang Kami")}
                      onChange={(e) =>
                        setField("about_header_eyebrow", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-8">
                    <label className="form-label">Judul Utama</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val("about_header_title")}
                      onChange={(e) =>
                        setField("about_header_title", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Deskripsi Header</label>
                    <textarea
                      rows={2}
                      className="form-control"
                      value={val("about_header_description")}
                      onChange={(e) =>
                        setField("about_header_description", e.target.value)
                      }
                    />
                  </div>
                </div>

                <h6 className="fw-bold text-primary mb-3">
                  Kartu Profil Perusahaan
                </h6>
                <div className="row g-3">
                  <div className="col-md-4">
                    <label className="form-label">Eyebrow Profil</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val("about_profile_eyebrow", "Profil Perusahaan")}
                      onChange={(e) =>
                        setField("about_profile_eyebrow", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-8">
                    <label className="form-label">Judul Profil</label>
                    <input
                      type="text"
                      className="form-control"
                      value={val("about_profile_title")}
                      onChange={(e) =>
                        setField("about_profile_title", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Paragraf 1</label>
                    <textarea
                      rows={3}
                      className="form-control"
                      value={val("about_profile_p1")}
                      onChange={(e) =>
                        setField("about_profile_p1", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Paragraf 2</label>
                    <textarea
                      rows={3}
                      className="form-control"
                      value={val("about_profile_p2")}
                      onChange={(e) =>
                        setField("about_profile_p2", e.target.value)
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: 4 KARTU KEUNGGULAN */}
            {activeTab === "ab-features" && (
              <div className="row g-3">
                {[1, 2, 3, 4].map((f) => (
                  <div key={f} className="col-md-6">
                    <div className="border rounded p-3 bg-light">
                      <h6 className="fw-bold mb-2">Kartu Keunggulan {f}</h6>
                      <div className="mb-2">
                        <label className="form-label small mb-1">
                          Ikon (Bootstrap Icon)
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={val(`about_feature${f}_icon`)}
                          onChange={(e) =>
                            setField(`about_feature${f}_icon`, e.target.value)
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
                          value={val(`about_feature${f}_title`)}
                          onChange={(e) =>
                            setField(`about_feature${f}_title`, e.target.value)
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
                          value={val(`about_feature${f}_desc`)}
                          onChange={(e) =>
                            setField(`about_feature${f}_desc`, e.target.value)
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 3: VISI & MISI */}
            {activeTab === "ab-vision" && (
              <div className="row g-4">
                <div className="col-md-6">
                  <div className="border rounded p-3 bg-light h-100">
                    <h6 className="fw-bold mb-3">Visi Perusahaan</h6>
                    <div className="mb-2">
                      <label className="form-label small mb-1">Ikon Visi</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={val("about_vision_icon", "bi-eye")}
                        onChange={(e) =>
                          setField("about_vision_icon", e.target.value)
                        }
                      />
                    </div>
                    <div className="mb-2">
                      <label className="form-label small mb-1">
                        Judul Visi
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={val("about_vision_title", "Visi Kami")}
                        onChange={(e) =>
                          setField("about_vision_title", e.target.value)
                        }
                      />
                    </div>
                    <div>
                      <label className="form-label small mb-1">Isi Visi</label>
                      <textarea
                        rows={4}
                        className="form-control form-control-sm"
                        value={val("about_vision_desc")}
                        onChange={(e) =>
                          setField("about_vision_desc", e.target.value)
                        }
                      />
                    </div>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="border rounded p-3 bg-light h-100">
                    <h6 className="fw-bold mb-3">Misi Perusahaan</h6>
                    <div className="mb-2">
                      <label className="form-label small mb-1">Ikon Misi</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={val("about_mission_icon", "bi-bullseye")}
                        onChange={(e) =>
                          setField("about_mission_icon", e.target.value)
                        }
                      />
                    </div>
                    <div className="mb-2">
                      <label className="form-label small mb-1">
                        Judul Misi
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={val("about_mission_title", "Misi Kami")}
                        onChange={(e) =>
                          setField("about_mission_title", e.target.value)
                        }
                      />
                    </div>
                    <div>
                      <label className="form-label small mb-1">
                        Daftar Poin Misi (1 baris = 1 poin bullet)
                      </label>
                      <textarea
                        rows={4}
                        className="form-control form-control-sm"
                        value={val("about_mission_items")}
                        onChange={(e) =>
                          setField("about_mission_items", e.target.value)
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: KANTOR PUSAT & CABANG */}
            {activeTab === "ab-offices" && (
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Eyebrow</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val("about_office_eyebrow", "Jangkauan Operasional")}
                    onChange={(e) =>
                      setField("about_office_eyebrow", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-8">
                  <label className="form-label">Judul Section</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val("about_office_title", "Kantor Pusat & Cabang")}
                    onChange={(e) =>
                      setField("about_office_title", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Kota Kantor Pusat</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val("contact_head_city", "Jakarta Pusat")}
                    onChange={(e) => {
                      setField("contact_head_city", e.target.value);
                      setField("about_head_office_city", e.target.value);
                    }}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Label Badge Pusat</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val("about_head_office_badge", "Kantor Pusat")}
                    onChange={(e) =>
                      setField("about_head_office_badge", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Label Badge Cabang</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val("about_branch_badge", "Kantor Cabang")}
                    onChange={(e) =>
                      setField("about_branch_badge", e.target.value)
                    }
                  />
                </div>
                <div className="col-md-8">
                  <label className="form-label">
                    Daftar Kota Kantor Cabang (1 baris = 1 kartu cabang)
                  </label>
                  <textarea
                    rows={5}
                    className="form-control"
                    value={val("about_branch_cities")}
                    onChange={(e) =>
                      setField("about_branch_cities", e.target.value)
                    }
                  />
                  <div className="form-text">
                    Jumlah cabang pada kalimat deskripsi akan otomatis
                    menyesuaikan jumlah baris yang diisi.
                  </div>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Teks Tombol Peta</label>
                  <input
                    type="text"
                    className="form-control"
                    value={val(
                      "about_office_btn_text",
                      "Lihat Alamat Lengkap & Peta"
                    )}
                    onChange={(e) =>
                      setField("about_office_btn_text", e.target.value)
                    }
                  />
                </div>
              </div>
            )}

            <div className="mt-4 pt-3 border-top">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSaving}
              >
                <i className="bi bi-check-lg me-1" />{" "}
                {isSaving
                  ? "Menyimpan..."
                  : "Simpan Perubahan Tentang Kami"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}