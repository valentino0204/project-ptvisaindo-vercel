"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { loadSiteData } from "@/data/siteStore";

const ADMIN_MENU = [
  { href: "/admin/dashboard", prefix: "/admin/dashboard", icon: "bi-speedometer2", label: "Dashboard" },
  { href: "/admin/settings", prefix: "/admin/settings", icon: "bi-gear", label: "Header & Footer" },
  { href: "/admin/home", prefix: "/admin/home", icon: "bi-house-door", label: "Beranda" },
  { href: "/admin/about", prefix: "/admin/about", icon: "bi-building", label: "Tentang Kami" },
  { href: "/admin/services", prefix: "/admin/services", icon: "bi-briefcase", label: "Layanan" },
  { href: "/admin/products", prefix: "/admin/products", icon: "bi-box-seam", label: "Produk" },
  { href: "/admin/portfolios", prefix: "/admin/portfolios", icon: "bi-images", label: "Portofolio" },
  { href: "/admin/contact", prefix: "/admin/contact", icon: "bi-envelope", label: "Kontak" },
  { href: "/admin/messages", prefix: "/admin/messages", icon: "bi-envelope-paper", label: "Pesan Masuk" },
  { href: "/admin/users", prefix: "/admin/users", icon: "bi-people", label: "Kelola User" },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [flashSuccess, setFlashSuccess] = useState("");
  const flashTimerRef = useRef(null);

  useEffect(() => {
    const checkSession = () => {
      const rawSession = window.localStorage.getItem("ptvisaindo_admin_session");
      if (!rawSession) {
        setAuthorized(false);
        router.replace("/login");
        return false;
      }
      setAuthorized(true);
      return true;
    };

    const refreshCounts = () => {
      const data = loadSiteData();
      const messages = Array.isArray(data.messages) ? data.messages : [];
      const unread = messages.filter((m) => m && !m.is_read).length;
      setUnreadCount(unread);
    };

    if (!checkSession()) return;
    refreshCounts();

    const onStorage = (e) => {
      if (e.key === "ptvisaindo_admin_session") {
        checkSession();
      }
      refreshCounts();
    };

    const onFlash = (e) => {
      if (flashTimerRef.current) {
        clearTimeout(flashTimerRef.current);
      }
      setFlashSuccess(e.detail || "Perubahan berhasil disimpan.");
      flashTimerRef.current = setTimeout(() => {
        setFlashSuccess("");
        flashTimerRef.current = null;
      }, 3500);
    };

    window.addEventListener("ptvisaindo:data-updated", refreshCounts);
    window.addEventListener("storage", onStorage);
    window.addEventListener("ptvisaindo:flash-success", onFlash);

    return () => {
      window.removeEventListener("ptvisaindo:data-updated", refreshCounts);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("ptvisaindo:flash-success", onFlash);
      if (flashTimerRef.current) {
        clearTimeout(flashTimerRef.current);
      }
    };
  }, [router]);

  function handleLogout() {
    window.localStorage.removeItem("ptvisaindo_admin_session");
    document.cookie =
      "ptvisaindo_admin=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    router.push("/login");
  }

  if (!authorized) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
        <div className="text-muted">Memeriksa sesi administrator...</div>
      </div>
    );
  }

  return (
    <div className="d-flex bg-light min-vh-100">
      <nav
        className="bg-dark text-white p-3 min-vh-100 flex-shrink-0"
        style={{ width: 240 }}
      >
        <h5 className="mb-4 fw-bold">Admin Panel</h5>
        <ul className="nav flex-column gap-1">
          {ADMIN_MENU.map((item) => {
            const isActive = pathname?.startsWith(item.prefix);
            return (
              <li key={item.href} className="nav-item">
                <Link
                  href={item.href}
                  className={`nav-link text-white d-flex justify-content-between align-items-center ${
                    isActive ? "bg-primary rounded" : ""
                  }`}
                >
                  <span>
                    <i className={`bi ${item.icon} me-2`} />
                    {item.label}
                  </span>
                  {item.href === "/admin/messages" && unreadCount > 0 && (
                    <span className="badge bg-danger rounded-pill">
                      {unreadCount}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          onClick={handleLogout}
          className="btn btn-outline-light btn-sm w-100 mt-4"
        >
          <i className="bi bi-box-arrow-right me-1" />
          Logout
        </button>
      </nav>

      <main className="flex-grow-1 p-4" style={{ minWidth: 0 }}>
        {flashSuccess && (
          <div className="alert alert-success alert-dismissible fade show">
            {flashSuccess}
            <button
              type="button"
              className="btn-close"
              onClick={() => setFlashSuccess("")}
            />
          </div>
        )}
        {children}
      </main>
    </div>
  );
}