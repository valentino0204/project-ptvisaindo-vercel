"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loadSiteData, saveSiteData } from "@/data/siteStore";

export default function AdminUsersCreatePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      setErrorMsg("Nama, email, dan password wajib diisi.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Password minimal 6 karakter.");
      return;
    }
    if (password !== passwordConfirmation) {
      setErrorMsg("Konfirmasi password tidak cocok.");
      return;
    }

    setIsSaving(true);
    try {
      const current = loadSiteData();
      const existing = Array.isArray(current.users) ? current.users : [];
      const emailTaken = existing.some(
        (u) => String(u.email || "").trim().toLowerCase() === cleanEmail
      );
      if (emailTaken) {
        setErrorMsg("Email sudah digunakan oleh user lain.");
        return;
      }

      const nextId =
        existing.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) +
        1;

      const newUser = {
        id: nextId,
        name: cleanName,
        email: cleanEmail,
        password,
        created_at: new Date().toISOString(),
      };

      const ok = saveSiteData({
        ...current,
        users: [...existing, newUser],
      });

      if (!ok) {
        setErrorMsg(
          "Gagal menyimpan user baru. Kemungkinan kuota localStorage browser sudah penuh."
        );
        return;
      }

      window.dispatchEvent(
        new CustomEvent("ptvisaindo:flash-success", {
          detail: "User baru berhasil ditambahkan.",
        })
      );
      router.push("/admin/users");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">Tambah User</h3>
          <p className="text-muted mb-0">
            Buat akun baru untuk mengakses Panel Admin
          </p>
        </div>
        <Link href="/admin/users" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left" /> Kembali
        </Link>
      </div>

      {errorMsg && <div className="alert alert-danger">{errorMsg}</div>}

      <div className="card shadow-sm">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="name" className="form-label">
                Nama Lengkap
              </label>
              <input
                type="text"
                id="name"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="email" className="form-label">
                Email
              </label>
              <input
                type="email"
                id="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  autoComplete="new-password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="password_confirmation" className="form-label">
                  Konfirmasi Password
                </label>
                <input
                  type="password"
                  id="password_confirmation"
                  autoComplete="new-password"
                  className="form-control"
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="d-flex gap-2">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSaving}
              >
                <i className="bi bi-check-lg me-1" />{" "}
                {isSaving ? "Menyimpan..." : "Simpan User"}
              </button>
              <Link href="/admin/users" className="btn btn-secondary">
                Batal
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}