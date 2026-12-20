"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  DEFAULT_SITE_DATA,
  getCurrentUser,
  loadSiteData,
  saveSiteData,
} from "@/data/siteStore";

function emitFlash(type, detail) {
  window.dispatchEvent(
    new CustomEvent(
      type === "error"
        ? "ptvisaindo:flash-error"
        : "ptvisaindo:flash-success",
      { detail }
    )
  );
}

function formatCreatedAt(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

export default function AdminUsersIndexPage() {
  const [data, setData] = useState(DEFAULT_SITE_DATA);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const syncData = () => {
      const loaded = loadSiteData();
      setData(loaded);
      setCurrentUser(getCurrentUser(loaded));
    };

    syncData();
    window.addEventListener("ptvisaindo:data-updated", syncData);
    window.addEventListener("storage", syncData);
    return () => {
      window.removeEventListener("ptvisaindo:data-updated", syncData);
      window.removeEventListener("storage", syncData);
    };
  }, []);

  function handleDeleteUser(id) {
    if (currentUser && String(currentUser.id) === String(id)) {
      emitFlash(
        "error",
        "Anda tidak dapat menghapus akun yang sedang digunakan."
      );
      return;
    }
    if (!window.confirm("Yakin ingin menghapus user ini?")) return;

    const latest = loadSiteData();
    const nextUsers = (Array.isArray(latest.users) ? latest.users : []).filter(
      (u) => String(u.id) !== String(id)
    );
    const updated = { ...latest, users: nextUsers };

    if (!saveSiteData(updated)) {
      emitFlash(
        "error",
        "Gagal menghapus user. Kemungkinan kuota localStorage browser sudah penuh."
      );
      return;
    }

    setData(updated);
    emitFlash("success", "User berhasil dihapus.");
  }

  const users = Array.isArray(data.users) ? data.users : [];

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h3 className="mb-1">Kelola User</h3>
          <p className="text-muted mb-0">
            Kelola akun pengguna yang memiliki akses ke Panel Admin
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link href="/admin/dashboard" className="btn btn-outline-secondary">
            <i className="bi bi-arrow-left" /> Dashboard
          </Link>
          <Link href="/admin/users/create" className="btn btn-primary">
            <i className="bi bi-plus-lg" /> Tambah User
          </Link>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-header bg-white fw-semibold d-flex justify-content-between align-items-center">
          <span>
            <i className="bi bi-people me-1 text-primary" /> Daftar User
          </span>
          <span className="badge bg-primary">{users.length} User</span>
        </div>
        <div className="card-body table-responsive">
          <table className="table table-bordered table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th width="55">No</th>
                <th>Nama</th>
                <th>Email</th>
                <th width="160">Dibuat Pada</th>
                <th width="155">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {users.length > 0 ? (
                users.map((user, index) => {
                  const isSelf =
                    currentUser &&
                    String(currentUser.id) === String(user.id);
                  return (
                    <tr key={user.id}>
                      <td>{index + 1}</td>
                      <td className="fw-semibold">
                        {user.name || "-"}
                        {isSelf && (
                          <span className="badge bg-info text-dark ms-1">
                            Akun Anda
                          </span>
                        )}
                      </td>
                      <td>{user.email || "-"}</td>
                      <td>{formatCreatedAt(user.created_at)}</td>
                      <td>
                        <Link
                          href={`/admin/users/${user.id}/edit`}
                          className="btn btn-sm btn-warning me-1"
                        >
                          Edit
                        </Link>
                        {!isSelf && (
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(user.id)}
                            className="btn btn-sm btn-danger"
                          >
                            Hapus
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="text-center text-muted py-4">
                    Belum ada data user.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}