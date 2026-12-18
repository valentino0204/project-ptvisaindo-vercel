"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DEFAULT_SITE_DATA,
  loadSiteData,
  saveSiteData,
} from "@/data/siteStore";

const DEFAULT_LOGO = "/images/logo-visa.png";

export default function AdminSettingsEditPage() {
  const router = useRouter();
  const [siteName, setSiteName] = useState("PT Visa Indo");
  const [footerDescription, setFooterDescription] = useState("");
  const [currentLogo, setCurrentLogo] = useState(DEFAULT_LOGO);

  useEffect(() => {
    const data = loadSiteData();
    const s = {
      ...DEFAULT_SITE_DATA.settings,
      ...(data.settings || {}),
    };
    setSiteName(s.site_name || s.site_brand_name || "PT Visa Indo");
    setFooterDescription(s.footer_description || "");
    setCurrentLogo(s.site_logo || DEFAULT_LOGO);
  }, []);

  function handleLogoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran logo maksimal 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCurrentLogo(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const cleanName = siteName.trim();
    if (!cleanName) return;

    const current = loadSiteData();
    const updated = {
      ...current,
      settings: {
        ...DEFAULT_SITE_DATA.settings,
        ...(current.settings || {}),
        site_name: cleanName,
        site_brand_name: cleanName,
        footer_description: footerDescription.trim(),
        site_logo: currentLogo,
      },
    };

    const ok = saveSiteData(updated);
    if (!ok) {
      alert(
        "Gagal menyimpan pengaturan. Kemungkinan ukuran logo melebihi batas localStorage browser."
      );
      return;
    }

    window.dispatchEvent(
      new CustomEvent("ptvisaindo:flash-success", {
        detail: "Pengaturan situs berhasil diperbarui.",
      })
    );
    router.push("/admin/settings");
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">Edit Pengaturan Situs</h3>
          <p className="text-muted mb-0">
            Perbarui logo, identitas, dan pengaturan halaman PT Visa Indo
          </p>
        </div>
        <Link href="/admin/settings" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left" /> Kembali
        </Link>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="site_name" className="form-label">
                Nama Situs
              </label>
              <input
                type="text"
                id="site_name"
                className="form-control"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="footer_description" className="form-label">
                Deskripsi Footer
              </label>
              <textarea
                id="footer_description"
                rows={4}
                className="form-control"
                value={footerDescription}
                onChange={(e) => setFooterDescription(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label className="form-label d-block">Logo Saat Ini</label>
              {currentLogo && (
                <img
                  src={currentLogo}
                  alt="Logo PT Visa Indo"
                  className="img-thumbnail mb-2"
                  style={{ maxHeight: 80, objectFit: "contain" }}
                />
              )}

              <label htmlFor="site_logo" className="form-label d-block">
                Ganti Logo (Opsional — JPG, JPEG, PNG, WEBP, maks. 2 MB)
              </label>
              <input
                type="file"
                id="site_logo"
                accept=".jpg,.jpeg,.png,.webp,image/*"
                className="form-control"
                onChange={handleLogoChange}
              />
            </div>

            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary">
                <i className="bi bi-check-lg" /> Perbarui Pengaturan
              </button>
              <Link href="/admin/settings" className="btn btn-secondary">
                Batal
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}