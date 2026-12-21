"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loadSiteData, saveSiteData } from "@/data/siteStore";

function cleanBranchName(rawName) {
  return (rawName || "")
    .trim()
    .replace(/^(\[?pusat\]?|head\s*office)\s*[:\-–—]?\s*/i, "")
    .trim();
}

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

export default function AdminContactBranchCreatePage() {
  const router = useRouter();
  const [officeType, setOfficeType] = useState("branch");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [phoneDisplay, setPhoneDisplay] = useState("");
  const [phone, setPhone] = useState("");
  const [mapQuery, setMapQuery] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    const cleanedName = cleanBranchName(name);
    const cleanedCity = city.trim();
    const cleanedAddress = address.trim();

    if (!cleanedName || !cleanedCity || !cleanedAddress) {
      emitFlash("error", "Nama kantor, kota, dan alamat lengkap wajib diisi.");
      return;
    }
    if (/alamat lengkap/i.test(cleanedAddress)) {
      emitFlash(
        "error",
        "Mohon isi alamat lengkap yang valid (bukan teks placeholder)."
      );
      return;
    }

    setIsSaving(true);
    try {
      const current = loadSiteData();
      const existing = Array.isArray(current?.branches)
        ? current.branches
        : [];
      const nextId =
        existing.reduce(
          (max, item) => Math.max(max, Number(item?.id) || 0),
          0
        ) + 1;

      const parsedSort = Number(sortOrder);
      const safeSortOrder = Number.isFinite(parsedSort)
        ? Math.max(0, Math.floor(parsedSort))
        : 0;

      const newBranch = {
        id: nextId,
        name: cleanedName,
        city: cleanedCity,
        display_city: cleanedCity,
        address: cleanedAddress,
        email: email.trim(),
        phone_display: phoneDisplay.trim(),
        phone: phone.trim(),
        whatsapp: "",
        map_query: mapQuery.trim() || cleanedAddress,
        sort_order: safeSortOrder,
        is_head_office: officeType === "head_office",
        is_active: isActive,
      };

      const ok = saveSiteData({
        ...current,
        branches: [...existing, newBranch],
      });

      if (!ok) {
        emitFlash(
          "error",
          "Gagal menyimpan kantor cabang. Kemungkinan kuota localStorage browser penuh."
        );
        return;
      }

      emitFlash("success", "Kantor cabang baru berhasil ditambahkan.");
      router.refresh();
      router.push("/admin/contact");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">Tambah Kantor Cabang</h3>
          <p className="text-muted mb-0">
            Tambahkan jaringan kantor cabang PT Visa Indo
          </p>
        </div>
        <Link href="/admin/contact" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left" /> Kembali
        </Link>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-4">
                <label htmlFor="office_type" className="form-label">
                  Status Kantor <span className="text-danger">*</span>
                </label>
                <select
                  id="office_type"
                  className="form-select"
                  value={officeType}
                  onChange={(e) => setOfficeType(e.target.value)}
                  required
                >
                  <option value="branch">Cabang</option>
                  <option value="head_office">Pusat</option>
                </select>
                <small className="text-muted">
                  Pilih <strong>Pusat</strong> untuk label Kantor Pusat.
                </small>
              </div>

              <div className="col-md-4">
                <label htmlFor="branch_name" className="form-label">
                  Nama Kantor <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  id="branch_name"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Kantor Cabang Kalimantan Timur"
                  required
                />
              </div>

              <div className="col-md-4">
                <label htmlFor="branch_city" className="form-label">
                  Kota <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  id="branch_city"
                  className="form-control"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Contoh: Samarinda"
                  required
                />
              </div>

              <div className="col-12">
                <label htmlFor="branch_address" className="form-label">
                  Alamat Lengkap <span className="text-danger">*</span>
                </label>
                <textarea
                  id="branch_address"
                  rows={3}
                  className="form-control"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Masukkan alamat jalan, gedung, dan kode pos..."
                  required
                />
              </div>

              <div className="col-md-4">
                <label htmlFor="branch_email" className="form-label">
                  Email Tujuan (untuk Form Kontak)
                </label>
                <input
                  type="email"
                  id="branch_email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="cabang@visaindo.co.id"
                />
              </div>

              <div className="col-md-4">
                <label htmlFor="phone_display" className="form-label">
                  No. Telepon (Tampilan)
                </label>
                <input
                  type="text"
                  id="phone_display"
                  className="form-control"
                  value={phoneDisplay}
                  onChange={(e) => setPhoneDisplay(e.target.value)}
                  placeholder="Contoh: (0541) 123-456"
                />
              </div>

              <div className="col-md-4">
                <label htmlFor="phone" className="form-label">
                  No. Telepon (Link tel:)
                </label>
                <input
                  type="text"
                  id="phone"
                  className="form-control"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Contoh: +62541123456"
                />
              </div>

              <div className="col-md-8">
                <label htmlFor="map_query" className="form-label">
                  Kata Kunci Pencarian Google Maps
                </label>
                <input
                  type="text"
                  id="map_query"
                  className="form-control"
                  value={mapQuery}
                  onChange={(e) => setMapQuery(e.target.value)}
                  placeholder="Kosongkan untuk otomatis memakai alamat"
                />
              </div>

              <div className="col-md-2">
                <label htmlFor="sort_order" className="form-label">
                  Urutan Tampil
                </label>
                <input
                  type="number"
                  id="sort_order"
                  className="form-control"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  min={0}
                  step={1}
                />
              </div>

              <div className="col-md-2 d-flex align-items-end">
                <div className="form-check mb-2">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="is_active"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="is_active">
                    Tampilkan
                  </label>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-top">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSaving}
              >
                <i className="bi bi-check-lg me-1" />{" "}
                {isSaving ? "Menyimpan..." : "Simpan Cabang"}
              </button>
              <Link href="/admin/contact" className="btn btn-secondary ms-2">
                Batal
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}