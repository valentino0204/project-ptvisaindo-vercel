"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { loadSiteData, saveSiteData } from "@/data/siteStore";

export default function AdminServicesEditPage() {
  const params = useParams();
  const router = useRouter();
  const serviceId = Number(
    Array.isArray(params?.id) ? params.id[0] : params?.id
  );

  const [found, setFound] = useState(true);
  const [title, setTitle] = useState("");
  const [icon, setIcon] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    const data = loadSiteData();
    const target = (data.services || []).find(
      (s) => Number(s.id) === serviceId
    );
    if (!target) {
      setFound(false);
      return;
    }
    setTitle(target.title || "");
    setIcon(target.icon || "");
    setDescription(target.description || "");
    setSortOrder(target.sort_order ?? 0);
    setIsActive(target.is_active !== false);
  }, [serviceId]);

  function handleSubmit(e) {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const current = loadSiteData();
    const existing = Array.isArray(current.services) ? current.services : [];
    const updatedServices = existing.map((s) =>
      Number(s.id) === serviceId
        ? {
            ...s,
            title: cleanTitle,
            icon: icon.trim(),
            description: description.trim(),
            sort_order: Math.max(0, Number(sortOrder) || 0),
            is_active: isActive,
          }
        : s
    );

    const ok = saveSiteData({
      ...current,
      services: updatedServices,
    });

    if (!ok) {
      alert(
        "Gagal menyimpan perubahan layanan. Kemungkinan kuota localStorage browser sudah penuh."
      );
      return;
    }

    window.dispatchEvent(
      new CustomEvent("ptvisaindo:flash-success", {
        detail: "Layanan berhasil diperbarui.",
      })
    );
    router.push("/admin/services");
  }

  if (!found) {
    return (
      <div className="card shadow-sm p-4">
        <h5>Data layanan tidak ditemukan.</h5>
        <Link href="/admin/services" className="btn btn-secondary mt-2">
          Kembali ke Kelola Layanan
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">Edit Layanan</h3>
          <p className="text-muted mb-0">Perbarui data layanan PT Visa Indo</p>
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
                  <i className={`bi ${icon.trim() || "bi-briefcase"}`} />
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
              <button type="submit" className="btn btn-primary">
                <i className="bi bi-check-lg" /> Perbarui Layanan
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