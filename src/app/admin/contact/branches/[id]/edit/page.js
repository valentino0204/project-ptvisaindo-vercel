"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { loadSiteData, saveSiteData } from "@/data/siteStore";

function cleanBranchName(rawName) {
  return (rawName || "")
    .trim()
    .replace(/^(\[?pusat\]?|head\s*office)\s*[:\-–—]?\s*/i, "")
    .trim();
}

export default function AdminContactBranchEditPage() {
  const params = useParams();
  const router = useRouter();
  const branchId = Number(
    Array.isArray(params?.id) ? params.id[0] : params?.id
  );

  const [found, setFound] = useState(true);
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

  useEffect(() => {
    const data = loadSiteData();
    const branch = (data.branches || []).find(
      (b) => Number(b.id) === branchId
    );
    if (!branch) {
      setFound(false);
      return;
    }

    const isHead =
      branch.is_head_office === true ||
      /^(\[?pusat\]?|head\s*office)\b/i.test((branch.name || "").trim());

    setOfficeType(isHead ? "head_office" : "branch");
    setName(cleanBranchName(branch.name || ""));
    setCity(branch.city || "");
    setAddress(branch.address || "");
    setEmail(branch.email || "");
    setPhoneDisplay(branch.phone_display || "");
    setPhone(branch.phone || "");
    setMapQuery(branch.map_query || "");
    setSortOrder(branch.sort_order ?? 0);
    setIsActive(branch.is_active !== false);
  }, [branchId]);

  function handleSubmit(e) {
    e.preventDefault();
    const cleanedName = cleanBranchName(name);
    const cleanedCity = city.trim();
    const cleanedAddress = address.trim();

    if (!cleanedName || !cleanedCity || !cleanedAddress) return;
    if (/alamat lengkap/i.test(cleanedAddress)) {
      alert("Mohon isi alamat lengkap yang valid (bukan teks placeholder).");
      return;
    }

    const current = loadSiteData();
    const updatedBranches = (current.branches || []).map((b) =>
      Number(b.id) === branchId
        ? {
            ...b,
            name: cleanedName,
            city: cleanedCity,
            display_city: cleanedCity,
            address: cleanedAddress,
            email: email.trim(),
            phone_display: phoneDisplay.trim(),
            phone: phone.trim(),
            map_query: mapQuery.trim() || cleanedAddress,
            sort_order: Number(sortOrder) || 0,
            is_head_office: officeType === "head_office",
            is_active: isActive,
          }
        : b
    );

    const ok = saveSiteData({
      ...current,
      branches: updatedBranches,
    });

    if (ok) {
      window.dispatchEvent(
        new CustomEvent("ptvisaindo:flash-success", {
          detail: "Kantor cabang berhasil diperbarui.",
        })
      );
      router.push("/admin/contact");
    }
  }

  if (!found) {
    return (
      <div className="card shadow-sm p-4">
        <h5>Data kantor cabang tidak ditemukan.</h5>
        <Link href="/admin/contact" className="btn btn-secondary mt-2">
          Kembali ke Kelola Kontak
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">Edit Kantor Cabang</h3>
          <p className="text-muted mb-0">
            Perbarui informasi kantor cabang PT Visa Indo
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
              <button type="submit" className="btn btn-primary">
                <i className="bi bi-check-lg me-1" /> Perbarui Cabang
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