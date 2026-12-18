"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DEFAULT_SITE_DATA,
  loadSiteData,
  saveSiteData,
} from "@/data/siteStore";

export default function AdminAboutEditPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [currentImg, setCurrentImg] = useState("");

  useEffect(() => {
    const data = loadSiteData();
    const settings = {
      ...DEFAULT_SITE_DATA.settings,
      ...(data.settings || {}),
    };
    setTitle(settings.about_header_title || "");
    setDescription(settings.about_header_description || "");
    setCurrentImg(settings.about_image || "");
  }, []);

  function handleFileChange(e) {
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
    if (!title.trim()) return;

    const current = loadSiteData();
    const updated = {
      ...current,
      settings: {
        ...DEFAULT_SITE_DATA.settings,
        ...(current.settings || {}),
        about_header_title: title.trim(),
        about_header_description: description.trim(),
        about_image: currentImg,
      },
    };

    const ok = saveSiteData(updated);
    if (ok) {
      window.dispatchEvent(
        new CustomEvent("ptvisaindo:flash-success", {
          detail: "Konten Tentang Kami berhasil diperbarui.",
        })
      );
      router.push("/admin/about");
    }
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">Edit Konten Tentang Kami</h3>
          <p className="text-muted mb-0">
            Perbarui header dan gambar halaman Tentang Kami PT Visa Indo
          </p>
        </div>
        <Link href="/admin/about" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left" /> Kembali
        </Link>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="about_header_title" className="form-label">
                Judul Utama
              </label>
              <input
                type="text"
                id="about_header_title"
                className="form-control"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="about_header_description" className="form-label">
                Deskripsi Header
              </label>
              <textarea
                id="about_header_description"
                rows={4}
                className="form-control"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label className="form-label d-block">Gambar Saat Ini</label>
              {currentImg ? (
                <img
                  src={currentImg}
                  alt="Tentang Kami"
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
                onChange={handleFileChange}
              />
            </div>

            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary">
                <i className="bi bi-check-lg" /> Perbarui Tentang Kami
              </button>
              <Link href="/admin/about" className="btn btn-secondary">
                Batal
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}