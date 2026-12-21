"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loadSiteData, saveSiteData } from "@/data/siteStore";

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
  if (!clean) return "bi-briefcase";
  const match = clean.match(/bi-[a-z0-9-]+/i);
  return match ? match[0].toLowerCase() : "bi-briefcase";
}

export default function AdminServicesCreatePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [icon, setIcon] = useState("bi-briefcase");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      emitFlash("error", "Nama layanan wajib diisi.");
      return;
    }

    setIsSaving(true);
    try {
      const parsedSort = Number(sortOrder);
      const safeSortOrder = Number.isFinite(parsedSort)
        ? Math.max(0, Math.floor(parsedSort))
        : 0;

      const normalizedIcon = normalizeIconClass(icon);
      const current = loadSiteData();
      const existing = Array.isArray(current?.services)
        ? current.services
        : [];
      const nextId =
        existing.reduce(
          (max, item) => Math.max(max, Number(item?.id) || 0),
          0
        ) + 1;

      const newService = {
        id: nextId,
        title: cleanTitle,
        icon: normalizedIcon,
        description: description.trim(),
        sort_order: safeSortOrder,
        is_active: isActive,
      };

      const ok = saveSiteData({
        ...current,
        services: [...existing, newService],
      });

      if (!ok) {
        emitFlash(
          "error",
          "Gagal menyimpan layanan. Kemungkinan kuota localStorage browser sudah penuh."
        );
        return;
      }

      emitFlash("success", "Layanan baru berhasil ditambahkan.");
      router.refresh();
      router.push("/admin/services");
    } finally {
      setIsSaving(false);
    }
  }

  const previewIcon = normalizeIconClass(icon);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">Tambah Layanan</h3>
          <p className="text-muted mb-0">Tambahkan layanan baru PT Visa Indo</p>
        </div>
        <Link href="/admin/services" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left" /> Kembali
        </Link>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="title" className="form-label">
                Nama Layanan
              </label>
              <input
                type="text"
                id="title"
                placeholder="Contoh: Penjualan Batu Bara"
                className="form-control"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="icon" className="form-label">
                Class Bootstrap Icon
              </label>
              <div className="input-group">
                <span className="input-group-text bg-light">
                  <i className={`bi ${previewIcon}`} />
                </span>
                <input
                  type="text"
                  id="icon"
                  placeholder="Contoh: bi-briefcase, bi-truck, bi-box-seam"
                  className="form-control"
                  value={icon}
                  onChange={(e) => setIcon(e.target.value)}
                />
              </div>
              <div className="form-text">
                Gunakan nama class Bootstrap Icons (misal:{" "}
                <code>bi-briefcase</code>, <code>bi-truck</code>,{" "}
                <code>bi-people</code>).
              </div>
            </div>

            <div className="mb-3">
              <label htmlFor="description" className="form-label">
                Deskripsi
              </label>
              <textarea
                id="description"
                rows={4}
                className="form-control"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="sort_order" className="form-label">
                Urutan Tampil
              </label>
              <input
                type="number"
                id="sort_order"
                min={0}
                step={1}
                className="form-control"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                required
              />
            </div>

            <div className="form-check mb-4">
              <input
                type="checkbox"
                id="is_active"
                className="form-check-input"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <label htmlFor="is_active" className="form-check-label">
                Tampilkan di Website
              </label>
            </div>

            <div className="d-flex gap-2">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSaving}
              >
                <i className="bi bi-check-lg" />{" "}
                {isSaving ? "Menyimpan..." : "Simpan Layanan"}
              </button>
              <Link href="/admin/services" className="btn btn-secondary">
                Batal
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}