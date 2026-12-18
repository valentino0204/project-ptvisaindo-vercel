"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { loadSiteData, saveSiteData } from "@/data/siteStore";

export default function AdminProductsEditPage() {
  const params = useParams();
  const router = useRouter();
  const productId = Number(
    Array.isArray(params?.id) ? params.id[0] : params?.id
  );

  const [found, setFound] = useState(true);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [secondaryDescription, setSecondaryDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [currentImg, setCurrentImg] = useState("");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    const data = loadSiteData();
    const target = (data.products || []).find(
      (p) => Number(p.id) === productId
    );
    if (!target) {
      setFound(false);
      return;
    }
    setTitle(target.title || "");
    setDescription(target.description || "");
    setSecondaryDescription(target.secondary_description || "");
    setSortOrder(target.sort_order ?? 0);
    setCurrentImg(target.image || "");
    setIsActive(target.is_active !== false);
  }, [productId]);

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

    const current = loadSiteData();
    const existing = Array.isArray(current.products) ? current.products : [];
    const updatedProducts = existing.map((p) =>
      Number(p.id) === productId
        ? {
            ...p,
            title: cleanTitle,
            description: description.trim(),
            secondary_description: secondaryDescription.trim(),
            sort_order: Math.max(0, Number(sortOrder) || 0),
            image: currentImg,
            is_active: isActive,
          }
        : p
    );

    const ok = saveSiteData({
      ...current,
      products: updatedProducts,
    });

    if (!ok) {
      alert(
        "Gagal menyimpan perubahan produk. Kemungkinan ukuran gambar melebihi batas localStorage browser."
      );
      return;
    }

    window.dispatchEvent(
      new CustomEvent("ptvisaindo:flash-success", {
        detail: "Produk berhasil diperbarui.",
      })
    );
    router.push("/admin/products");
  }

  if (!found) {
    return (
      <div className="card shadow-sm p-4">
        <h5>Data produk tidak ditemukan.</h5>
        <Link href="/admin/products" className="btn btn-secondary mt-2">
          Kembali ke Kelola Produk
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">Edit Produk</h3>
          <p className="text-muted mb-0">Perbarui data produk PT Visa Indo</p>
        </div>
        <Link href="/admin/products" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left" /> Kembali
        </Link>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="title" className="form-label">
                Nama Produk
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
              <label htmlFor="description" className="form-label">
                Deskripsi Paragraf 1
              </label>
              <textarea
                id="description"
                rows={3}
                className="form-control"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="secondary_description" className="form-label">
                Deskripsi Paragraf 2 (Opsional)
              </label>
              <textarea
                id="secondary_description"
                rows={3}
                className="form-control"
                value={secondaryDescription}
                onChange={(e) => setSecondaryDescription(e.target.value)}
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
                <i className="bi bi-check-lg" /> Perbarui Produk
              </button>
              <Link href="/admin/products" className="btn btn-secondary">
                Batal
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}