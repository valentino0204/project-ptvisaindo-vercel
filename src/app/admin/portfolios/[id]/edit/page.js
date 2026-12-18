"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { loadSiteData, saveSiteData } from "@/data/siteStore";

export default function AdminPortfoliosEditPage() {
  const params = useParams();
  const router = useRouter();
  const portfolioId = Number(
    Array.isArray(params?.id) ? params.id[0] : params?.id
  );

  const [found, setFound] = useState(true);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [year, setYear] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [currentImg, setCurrentImg] = useState("");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    const data = loadSiteData();
    const target = (data.portfolios || []).find(
      (p) => Number(p.id) === portfolioId
    );
    if (!target) {
      setFound(false);
      return;
    }
    setTitle(target.title || "");
    setCategory(target.category || "");
    setYear(target.year !== undefined && target.year !== null ? String(target.year) : "");
    setDescription(target.description || "");
    setSortOrder(target.sort_order ?? 0);
    setCurrentImg(target.image || "");
    setIsActive(target.is_active !== false);
  }, [portfolioId]);

  function handleImageFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran gambar maksimal 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCurrentImg(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const cleanYearStr = String(year).trim();
    const parsedYear =
      cleanYearStr !== "" && !Number.isNaN(Number(cleanYearStr))
        ? Number(cleanYearStr)
        : "";

    const current = loadSiteData();
    const updatedPortfolios = (current.portfolios || []).map((p) =>
      Number(p.id) === portfolioId
        ? {
            ...p,
            title: cleanTitle,
            category: category.trim(),
            year: parsedYear,
            description: description.trim(),
            sort_order: Number(sortOrder) || 0,
            image: currentImg,
            is_active: isActive,
          }
        : p
    );

    const ok = saveSiteData({
      ...current,
      portfolios: updatedPortfolios,
    });

    if (!ok) {
      alert(
        "Gagal menyimpan perubahan. Kemungkinan ukuran gambar melebihi batas localStorage browser."
      );
      return;
    }

    window.dispatchEvent(
      new CustomEvent("ptvisaindo:flash-success", {
        detail: "Data portofolio berhasil diperbarui.",
      })
    );
    router.push("/admin/portfolios");
  }

  if (!found) {
    return (
      <div className="card shadow-sm p-4">
        <h5>Data portofolio tidak ditemukan.</h5>
        <Link href="/admin/portfolios" className="btn btn-secondary mt-2">
          Kembali ke Kelola Portofolio
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">Edit Portofolio</h3>
          <p className="text-muted mb-0">Perbarui data portofolio PT Visa Indo</p>
        </div>
        <Link href="/admin/portfolios" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left" /> Kembali
        </Link>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="title" className="form-label">
                Judul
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

            <div className="row">
              <div className="col-md-6 mb-3">
                <label htmlFor="category" className="form-label">
                  Kategori
                </label>
                <input
                  type="text"
                  id="category"
                  placeholder="Contoh: Penjualan, Logistik, Kemitraan"
                  className="form-control"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              </div>

              <div className="col-md-6 mb-3">
                <label htmlFor="year" className="form-label">
                  Tahun
                </label>
                <input
                  type="number"
                  id="year"
                  min={1900}
                  max={2100}
                  placeholder="Contoh: 2025"
                  className="form-control"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                />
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

            <div className="mb-3">
              <label className="form-label d-block">Gambar Saat Ini</label>
              {currentImg ? (
                <img
                  src={currentImg}
                  alt={title}
                  className="img-thumbnail mb-2"
                  style={{ width: 160, height: 105, objectFit: "cover" }}
                />
              ) : (
                <p className="text-muted small mb-2">Belum ada gambar.</p>
              )}

              <label htmlFor="image" className="form-label d-block">
                Ganti Gambar (Opsional — JPG, JPEG, PNG, WEBP, maks. 2 MB)
              </label>
              <input
                type="file"
                id="image"
                accept=".jpg,.jpeg,.png,.webp,image/*"
                className="form-control"
                onChange={handleImageFile}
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
                <i className="bi bi-check-lg" /> Perbarui Portofolio
              </button>
              <Link href="/admin/portfolios" className="btn btn-secondary">
                Batal
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}