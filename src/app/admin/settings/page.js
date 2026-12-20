"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  DEFAULT_SITE_DATA,
  loadSiteData,
  saveSiteData,
} from "@/data/siteStore";
import { uploadAdminMedia } from "@/lib/uploadMedia";

const DEFAULT_LOGO = "/images/logo-visa.png";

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

export default function AdminSettingsIndexPage() {
  const [data, setData] = useState(DEFAULT_SITE_DATA);
  const [formSettings, setFormSettings] = useState(DEFAULT_SITE_DATA.settings);
  const [menus, setMenus] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [newLabel, setNewLabel] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newOrder, setNewOrder] = useState(1);
  const [newIsButton, setNewIsButton] = useState(false);
  const [newIsActive, setNewIsActive] = useState(true);

  useEffect(() => {
    const syncData = () => {
      const loaded = loadSiteData();
      setData(loaded);
      setFormSettings({
        ...DEFAULT_SITE_DATA.settings,
        ...(loaded.settings || {}),
      });
      const sortedMenus = [...(loaded.navMenus || [])].sort(
        (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
      );
      setMenus(sortedMenus);
      setNewOrder(sortedMenus.length + 1);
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

  async function handleLogoUpload(e) {
    const input = e.target;
    const file = input?.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const result = await uploadAdminMedia(file, {
        maxImageBytes: 8 * 1024 * 1024,
        maxImageWidth: 1024,
        imageQuality: 0.85,
      });
      if (result.kind !== "image") {
        throw new Error("Pilih file gambar (JPG, PNG, WEBP, atau GIF).");
      }
      setField("site_logo", result.url);
      emitFlash(
        "success",
        result.compressed
          ? "Logo berhasil dikompresi. Klik Simpan Pengaturan Logo & Footer untuk menerapkan."
          : "Logo berhasil dimuat. Klik Simpan Pengaturan Logo & Footer untuk menerapkan."
      );
    } catch (err) {
      emitFlash("error", err?.message || "Gagal memproses logo.");
    } finally {
      setIsUploading(false);
      if (input) input.value = "";
    }
  }

  function handleAddMenu(e) {
    e.preventDefault();
    const cleanLabel = newLabel.trim();
    const cleanUrl = newUrl.trim();
    if (!cleanLabel || !cleanUrl) return;

    const latest = loadSiteData();
    const existingMenus = Array.isArray(latest.navMenus) ? latest.navMenus : [];
    const nextId =
      existingMenus.reduce((max, m) => Math.max(max, Number(m.id) || 0), 0) + 1;

    const parsedOrder = Number(newOrder);
    const added = {
      id: nextId,
      label: cleanLabel,
      url: cleanUrl,
      sort_order: Number.isFinite(parsedOrder) ? Math.max(0, parsedOrder) : 0,
      is_button: newIsButton,
      is_active: newIsActive,
    };

    const nextMenus = [...existingMenus, added].sort(
      (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
    );
    const updated = { ...latest, navMenus: nextMenus };

    if (!saveSiteData(updated)) {
      emitFlash(
        "error",
        "Gagal menambah menu. Kemungkinan kuota localStorage browser sudah penuh."
      );
      return;
    }

    setMenus(nextMenus);
    setData(updated);
    setNewLabel("");
    setNewUrl("");
    setNewOrder(nextMenus.length + 1);
    setNewIsButton(false);
    setNewIsActive(true);
    emitFlash("success", "Menu navigasi baru berhasil ditambahkan.");
  }

  function handleMenuRowChange(id, field, value) {
    setMenus((prev) =>
      prev.map((m) =>
        String(m.id) === String(id) ? { ...m, [field]: value } : m
      )
    );
  }

  function handleSaveMenuRow(id) {
    const latest = loadSiteData();
    const sorted = [...menus]
      .map((m) => {
        if (String(m.id) !== String(id)) return m;
        const parsedOrder = Number(m.sort_order);
        return {
          ...m,
          label: (m.label || "").trim(),
          url: (m.url || "").trim(),
          sort_order: Number.isFinite(parsedOrder)
            ? Math.max(0, parsedOrder)
            : 0,
        };
      })
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));

    const updated = { ...latest, navMenus: sorted };
    if (!saveSiteData(updated)) {
      emitFlash(
        "error",
        "Gagal menyimpan perubahan menu. Kemungkinan kuota localStorage browser sudah penuh."
      );
      return;
    }

    setMenus(sorted);
    setData(updated);
    emitFlash("success", "Perubahan menu berhasil disimpan.");
  }

  function handleDeleteMenu(id) {
    if (!window.confirm("Hapus menu ini?")) return;
    const latest = loadSiteData();
    const filtered = (latest.navMenus || []).filter(
      (m) => String(m.id) !== String(id)
    );
    const updated = { ...latest, navMenus: filtered };

    if (!saveSiteData(updated)) {
      emitFlash("error", "Gagal menghapus menu dari browser.");
      return;
    }

    setMenus(filtered);
    setData(updated);
    emitFlash("success", "Menu navigasi berhasil dihapus.");
  }

  function handleDeleteCustomPage(id) {
    if (!window.confirm("Hapus halaman ini?")) return;
    const latest = loadSiteData();
    const nextPages = (latest.customPages || []).filter(
      (p) => String(p.id) !== String(id)
    );
    const updated = { ...latest, customPages: nextPages };

    if (!saveSiteData(updated)) {
      emitFlash("error", "Gagal menghapus halaman tambahan.");
      return;
    }

    setData(updated);
    emitFlash("success", "Halaman tambahan berhasil dihapus.");
  }

  function handleSaveFooter(e) {
    e.preventDefault();
    setIsSaving(true);

    try {
      const latest = loadSiteData();
      const brandName = (
        formSettings.site_brand_name ||
        formSettings.site_name ||
        "PT VISA INDO"
      ).trim();

      const updatedSettings = {
        ...DEFAULT_SITE_DATA.settings,
        ...(latest.settings || {}),
        ...formSettings,
        site_brand_name: brandName,
        site_name: brandName,
      };

      const updated = {
        ...latest,
        navMenus: menus,
        settings: updatedSettings,
      };

      if (!saveSiteData(updated)) {
        emitFlash(
          "error",
          "Gagal menyimpan pengaturan. Kemungkinan ukuran logo melebihi batas localStorage browser."
        );
        return;
      }

      setData(updated);
      setFormSettings(updatedSettings);
      emitFlash("success", "Pengaturan logo & footer berhasil disimpan.");
    } finally {
      setIsSaving(false);
    }
  }

  const logoPath = val("site_logo", DEFAULT_LOGO);
  const customPages = data.customPages || [];

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h3 className="mb-1">Kelola Header, Menu &amp; Footer</h3>
          <p className="text-muted mb-0">
            Atur logo, daftar menu navbar, halaman tambahan, dan konten footer
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link
            href="/admin/settings/edit"
            className="btn btn-outline-secondary btn-sm"
          >
            <i className="bi bi-sliders me-1" /> Edit Ringkas
          </Link>
          <Link href="/admin/settings/pages/create" className="btn btn-primary">
            <i className="bi bi-file-earmark-plus me-1" /> Buat Halaman Baru
          </Link>
        </div>
      </div>

      {/* BAGIAN 1: KELOLA MENU NAVBAR */}
      <div className="card shadow-sm mb-4">
        <div className="card-header bg-white py-3">
          <h5 className="mb-0">
            1. Daftar Menu Navigasi (Navbar Atas &amp; Footer)
          </h5>
        </div>
        <div className="card-body">
          <form
            onSubmit={handleAddMenu}
            className="row g-2 align-items-end p-3 mb-3 bg-light rounded border"
          >
            <div className="col-md-3">
              <label className="form-label small fw-semibold mb-1">
                Label Menu
              </label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Contoh: Berita / Karir"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold mb-1">
                URL / Path Halaman
              </label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Contoh: /halaman/karir atau https://..."
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                required
              />
            </div>
            <div className="col-md-1">
              <label className="form-label small fw-semibold mb-1">Urutan</label>
              <input
                type="number"
                className="form-control form-control-sm"
                value={newOrder}
                onChange={(e) => setNewOrder(e.target.value)}
                min={0}
              />
            </div>
            <div className="col-md-2">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="newIsBtn"
                  checked={newIsButton}
                  onChange={(e) => setNewIsButton(e.target.checked)}
                />
                <label className="form-check-label small" htmlFor="newIsBtn">
                  Gaya Tombol
                </label>
              </div>
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="newIsActive"
                  checked={newIsActive}
                  onChange={(e) => setNewIsActive(e.target.checked)}
                />
                <label
                  className="form-check-label small"
                  htmlFor="newIsActive"
                >
                  Aktif
                </label>
              </div>
            </div>
            <div className="col-md-2">
              <button type="submit" className="btn btn-sm btn-success w-100">
                <i className="bi bi-plus-lg" /> Tambah Menu
              </button>
            </div>
          </form>

          <div className="table-responsive">
            <table className="table table-sm table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th width="75">Urutan</th>
                  <th>Label Menu</th>
                  <th>URL Tujuan</th>
                  <th>Tampilan</th>
                  <th>Status</th>
                  <th width="130" className="text-end">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {menus.map((menu) => (
                  <tr key={menu.id}>
                    <td>
                      <input
                        type="number"
                        value={menu.sort_order ?? 0}
                        onChange={(e) =>
                          handleMenuRowChange(
                            menu.id,
                            "sort_order",
                            e.target.value
                          )
                        }
                        className="form-control form-control-sm"
                        min={0}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        value={menu.label || ""}
                        onChange={(e) =>
                          handleMenuRowChange(menu.id, "label", e.target.value)
                        }
                        className="form-control form-control-sm"
                        required
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        value={menu.url || ""}
                        onChange={(e) =>
                          handleMenuRowChange(menu.id, "url", e.target.value)
                        }
                        className="form-control form-control-sm"
                        required
                      />
                    </td>
                    <td>
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={Boolean(menu.is_button)}
                          onChange={(e) =>
                            handleMenuRowChange(
                              menu.id,
                              "is_button",
                              e.target.checked
                            )
                          }
                        />
                        <label className="form-check-label small">Tombol</label>
                      </div>
                    </td>
                    <td>
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={menu.is_active !== false}
                          onChange={(e) =>
                            handleMenuRowChange(
                              menu.id,
                              "is_active",
                              e.target.checked
                            )
                          }
                        />
                        <label className="form-check-label small">Aktif</label>
                      </div>
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        onClick={() => handleSaveMenuRow(menu.id)}
                        className="btn btn-sm btn-outline-primary me-1"
                        title="Simpan perubahan menu"
                      >
                        <i className="bi bi-check-lg" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMenu(menu.id)}
                        className="btn btn-sm btn-outline-danger"
                        title="Hapus menu"
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* BAGIAN 2: HALAMAN WEBSITE TAMBAHAN */}
      <div className="card shadow-sm mb-4">
        <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 className="mb-0">2. Halaman Website Tambahan</h5>
          <Link
            href="/admin/settings/pages/create"
            className="btn btn-sm btn-outline-primary"
          >
            + Halaman Baru
          </Link>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Judul Halaman</th>
                <th>URL Publik</th>
                <th>Status</th>
                <th width="160" className="text-end">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {customPages.length > 0 ? (
                customPages.map((page) => (
                  <tr key={page.id}>
                    <td className="fw-semibold">{page.title}</td>
                    <td>
                      <code>/halaman/{page.slug}</code>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          page.is_active !== false
                            ? "bg-success"
                            : "bg-secondary"
                        }`}
                      >
                        {page.is_active !== false ? "Aktif" : "Draft"}
                      </span>
                    </td>
                    <td className="text-end">
                      <a
                        href={`/halaman/${page.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-outline-secondary me-1"
                        title="Lihat"
                      >
                        <i className="bi bi-box-arrow-up-right" />
                      </a>
                      <Link
                        href={`/admin/settings/pages/${page.id}/edit`}
                        className="btn btn-sm btn-outline-primary me-1"
                        title="Edit"
                      >
                        <i className="bi bi-pencil" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomPage(page.id)}
                        className="btn btn-sm btn-outline-danger"
                        title="Hapus"
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="text-center py-3 text-muted">
                    Belum ada halaman tambahan. Klik{" "}
                    <strong>Buat Halaman Baru</strong> untuk menambahkan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* BAGIAN 3: LOGO & FOOTER */}
      <div className="card shadow-sm">
        <div className="card-header bg-white py-3">
          <h5 className="mb-0">3. Pengaturan Logo &amp; Footer</h5>
        </div>
        <div className="card-body">
          <form onSubmit={handleSaveFooter}>
            <div className="row g-3 align-items-center mb-3">
              <div className="col-md-3">
                <div className="border rounded p-2 bg-light text-center">
                  <img
                    src={logoPath}
                    alt="Logo"
                    style={{ maxHeight: 50, width: "auto" }}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = DEFAULT_LOGO;
                    }}
                  />
                </div>
              </div>
              <div className="col-md-5">
                <label className="form-label">Ganti Logo</label>
                <input
                  type="file"
                  accept="image/*"
                  disabled={isUploading || isSaving}
                  className="form-control"
                  onChange={handleLogoUpload}
                />
                {isUploading && (
                  <div className="form-text text-primary">
                    Memproses dan mengompresi logo...
                  </div>
                )}
              </div>
              <div className="col-md-4">
                <label className="form-label">Nama Brand</label>
                <input
                  type="text"
                  className="form-control"
                  value={val("site_brand_name", "PT VISA INDO")}
                  onChange={(e) => setField("site_brand_name", e.target.value)}
                />
              </div>
              <div className="col-12">
                <label className="form-label">Deskripsi Footer</label>
                <textarea
                  rows={2}
                  className="form-control"
                  value={val("footer_description")}
                  onChange={(e) =>
                    setField("footer_description", e.target.value)
                  }
                />
              </div>
              <div className="col-12">
                <label className="form-label">
                  Alamat Kantor Pusat di Footer
                </label>
                <textarea
                  rows={2}
                  className="form-control"
                  value={val("footer_address")}
                  onChange={(e) => setField("footer_address", e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Email Footer</label>
                <input
                  type="email"
                  className="form-control"
                  value={val("footer_email")}
                  onChange={(e) => setField("footer_email", e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Telepon (Tampilan)</label>
                <input
                  type="text"
                  className="form-control"
                  value={val("footer_phone_display")}
                  onChange={(e) =>
                    setField("footer_phone_display", e.target.value)
                  }
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Telepon (Link tel:)</label>
                <input
                  type="text"
                  className="form-control"
                  value={val("footer_phone_link")}
                  onChange={(e) =>
                    setField("footer_phone_link", e.target.value)
                  }
                />
              </div>
              <div className="col-12">
                <label className="form-label">Teks Hak Cipta</label>
                <input
                  type="text"
                  className="form-control"
                  value={val("footer_copyright", "Hak cipta dilindungi.")}
                  onChange={(e) =>
                    setField("footer_copyright", e.target.value)
                  }
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isUploading || isSaving}
            >
              <i className="bi bi-check-lg me-1" />{" "}
              {isSaving
                ? "Menyimpan..."
                : "Simpan Pengaturan Logo & Footer"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}