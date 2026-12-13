"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { loadSiteData, saveSiteData } from "@/data/siteStore";

export default function AdminUsersEditPage() {
  const params = useParams();
  const router = useRouter();
  const userId = Number(
    Array.isArray(params?.id) ? params.id[0] : params?.id
  );

  const [found, setFound] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const data = loadSiteData();
    const target = (data.users || []).find((u) => Number(u.id) === userId);
    if (!target) {
      setFound(false);
      return;
    }
    setName(target.name || "");
    setEmail(target.email || "");
  }, [userId]);

  function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");

    if (!name.trim() || !email.trim()) {
      setErrorMsg("Nama dan email wajib diisi.");
      return;
    }

    if (password) {
      if (password.length < 6) {
        setErrorMsg("Password baru minimal 6 karakter.");
        return;
      }
      if (password !== passwordConfirmation) {
        setErrorMsg("Konfirmasi password baru tidak cocok.");
        return;
      }
    }

    const current = loadSiteData();
    const usersList = current.users || [];
    const emailTaken = usersList.some(
      (u) =>
        Number(u.id) !== userId &&
        (u.email || "").toLowerCase() === email.trim().toLowerCase()
    );
    if (emailTaken) {
      setErrorMsg("Email sudah digunakan oleh user lain.");
      return;
    }

    const updatedUsers = usersList.map((u) => {
      if (Number(u.id) !== userId) return u;
      return {
        ...u,
        name: name.trim(),
        email: email.trim(),
        ...(password ? { password } : {}),
      };
    });

    saveSiteData({
      ...current,
      users: updatedUsers,
    });

    window.dispatchEvent(
      new CustomEvent("ptvisaindo:flash-success", {
        detail: "Data user berhasil diperbarui.",
      })
    );
    router.push("/admin/users");
  }

  if (!found) {
    return (
      <div className="card shadow-sm p-4">
        <h5>Data user tidak ditemukan.</h5>
        <Link href="/admin/users" className="btn btn-secondary mt-2">
          Kembali ke Kelola User
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">Edit User</h3>
          <p className="text-muted mb-0">
            Perbarui nama, email, atau password user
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
                  Password Baru{" "}
                  <span className="text-muted small">
                    (Kosongkan jika tidak diubah)
                  </span>
                </label>
                <input
                  type="password"
                  id="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="col-md-6">
                <label
                  htmlFor="password_confirmation"
                  className="form-label"
                >
                  Konfirmasi Password Baru
                </label>
                <input
                  type="password"
                  id="password_confirmation"
                  className="form-control"
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary">
              <i className="bi bi-check-lg me-1" /> Simpan Perubahan
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}