"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { loadSiteData, saveSiteData } from "@/data/siteStore";

function loadUserSnapshot(userId) {
  const data = loadSiteData();
  const target = (data?.users || []).find(
    (u) => String(u.id) === String(userId)
  );
  if (!target) {
    return { found: false, initialValues: null };
  }
  return {
    found: true,
    initialValues: {
      name: target.name || "",
      email: target.email || "",
    },
  };
}

function UserEditForm({ userId, initialValues }) {
  const router = useRouter();
  const [name, setName] = useState(initialValues.name);
  const [email, setEmail] = useState(initialValues.email);
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail) {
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

    setIsSaving(true);
    try {
      const current = loadSiteData();
      const usersList = Array.isArray(current.users) ? current.users : [];
      const emailTaken = usersList.some(
        (u) =>
          String(u.id) !== String(userId) &&
          String(u.email || "").trim().toLowerCase() === cleanEmail
      );
      if (emailTaken) {
        setErrorMsg("Email sudah digunakan oleh user lain.");
        return;
      }

      const updatedUsers = usersList.map((u) => {
        if (String(u.id) !== String(userId)) return u;
        return {
          ...u,
          name: cleanName,
          email: cleanEmail,
          ...(password ? { password } : {}),
        };
      });

      const ok = saveSiteData({
        ...current,
        users: updatedUsers,
      });

      if (!ok) {
        setErrorMsg(
          "Gagal menyimpan perubahan user. Kemungkinan kuota localStorage browser sudah penuh."
        );
        return;
      }

      try {
        const sessionRaw = window.localStorage.getItem(
          "ptvisaindo_admin_session"
        );
        if (sessionRaw) {
          const session = JSON.parse(sessionRaw);
          if (String(session.id) === String(userId)) {
            window.localStorage.setItem(
              "ptvisaindo_admin_session",
              JSON.stringify({
                ...session,
                name: cleanName,
                email: cleanEmail,
              })
            );
          }
        }
      } catch {
        // Abaikan jika sesi tidak valid
      }

      window.dispatchEvent(
        new CustomEvent("ptvisaindo:flash-success", {
          detail: "Data user berhasil diperbarui.",
        })
      );
      router.push("/admin/users");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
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
                  autoComplete="new-password"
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
                  autoComplete="new-password"
                  className="form-control"
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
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
                {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
              <Link href="/admin/users" className="btn btn-secondary">
                Batal
              </Link>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default function AdminUsersEditPage() {
  const params = useParams();
  const userId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [snapshot, setSnapshot] = useState({
    loaded: false,
    found: true,
    version: 0,
    initialValues: null,
  });

  useEffect(() => {
    const syncFromStore = () => {
      const next = loadUserSnapshot(userId);
      setSnapshot((prev) => ({
        loaded: true,
        found: next.found,
        version: prev.version + 1,
        initialValues: next.initialValues,
      }));
    };

    const timer = window.setTimeout(syncFromStore, 0);
    window.addEventListener("ptvisaindo:data-updated", syncFromStore);
    window.addEventListener("storage", syncFromStore);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("ptvisaindo:data-updated", syncFromStore);
      window.removeEventListener("storage", syncFromStore);
    };
  }, [userId]);

  if (snapshot.loaded && !snapshot.found) {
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

      {snapshot.initialValues ? (
        <UserEditForm
          key={`${userId}-${snapshot.version}`}
          userId={userId}
          initialValues={snapshot.initialValues}
        />
      ) : (
        <div className="card shadow-sm p-4 text-muted">
          Memuat data user...
        </div>
      )}
    </div>
  );
}