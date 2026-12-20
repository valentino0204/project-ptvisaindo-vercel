"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loadSiteData } from "@/data/siteStore";

const MAX_ATTEMPTS = 6;
const LOCKOUT_MS = 60 * 1000;

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [errors, setErrors] = useState({});
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = {};
    const now = Date.now();

    if (lockedUntil > now) {
      const sisaDetik = Math.ceil((lockedUntil - now) / 1000);
      setErrors({
        email: `Terlalu banyak percobaan login. Coba lagi dalam ${sisaDetik} detik.`,
      });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      nextErrors.email = "Email administrator wajib diisi.";
    }
    if (!password) {
      nextErrors.password = "Password wajib diisi.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const data = loadSiteData();
      const users = Array.isArray(data?.users) ? data.users : [];
      const matchedUser = users.find(
        (u) => String(u.email || "").trim().toLowerCase() === cleanEmail
      );

      const isFallbackAdmin =
        cleanEmail === "admin@visaindo.co.id" && password === "admin123";
      const validPassword = matchedUser
        ? matchedUser.password
          ? matchedUser.password === password
          : password === "admin123"
        : isFallbackAdmin;

      if (!validPassword) {
        const nextAttempts = attempts + 1;
        setAttempts(nextAttempts);
        if (nextAttempts >= MAX_ATTEMPTS) {
          setLockedUntil(Date.now() + LOCKOUT_MS);
          setErrors({
            email:
              "Terlalu banyak percobaan login. Silakan tunggu 1 menit sebelum mencoba lagi.",
          });
        } else {
          setErrors({
            email: "Email atau password salah.",
          });
        }
        return;
      }

      setAttempts(0);
      setLockedUntil(0);

      const sessionPayload = {
        id: matchedUser?.id ?? "default-admin",
        name: matchedUser?.name || "Administrator PT Visa Indo",
        email: matchedUser?.email || cleanEmail,
        role: matchedUser?.role || "Super Admin",
        remember,
        loggedInAt: Date.now(),
      };

      window.localStorage.setItem(
        "ptvisaindo_admin_session",
        JSON.stringify(sessionPayload)
      );

      const isHttps =
        typeof window !== "undefined" &&
        window.location.protocol === "https:";
      const maxAgeAttr = remember ? "; max-age=2592000" : "";
      document.cookie = `ptvisaindo_admin=1; path=/; SameSite=Lax${maxAgeAttr}${
        isHttps ? "; Secure" : ""
      }`;

      router.push("/admin/dashboard");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <style jsx global>{`
        .login-page-bg {
          background: linear-gradient(
            135deg,
            #0f172a 0%,
            #1e3a8a 55%,
            #0f172a 100%
          );
          min-height: 100vh;
          position: relative;
        }
        .login-page-bg::before {
          content: "";
          position: fixed;
          inset: 0;
          background: radial-gradient(
              circle at top right,
              rgba(59, 130, 246, 0.22),
              transparent 45%
            ),
            radial-gradient(
              circle at bottom left,
              rgba(14, 165, 233, 0.18),
              transparent 45%
            );
          pointer-events: none;
        }
        .login-card {
          max-width: 430px;
          border: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: 1rem;
          backdrop-filter: blur(10px);
          background: rgba(255, 255, 255, 0.97);
          box-shadow: 0 20px 45px rgba(0, 0, 0, 0.35);
          position: relative;
          z-index: 1;
        }
        .brand-logo-wrap {
          width: 74px;
          height: 74px;
          margin: 0 auto 14px;
          border-radius: 50%;
          background: #f8fafc;
          border: 2px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 6px 16px rgba(15, 23, 42, 0.08);
          overflow: hidden;
        }
        .brand-logo-wrap img {
          width: 54px;
          height: 54px;
          object-fit: contain;
        }
        .btn-login {
          background: linear-gradient(90deg, #1e3a8a, #2563eb);
          border: none;
          font-weight: 600;
          padding: 0.65rem 1rem;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .btn-login:hover {
          background: linear-gradient(90deg, #1d4ed8, #1e40af);
          transform: translateY(-1px);
          box-shadow: 0 8px 20px rgba(37, 99, 235, 0.35);
        }
      `}</style>

      <div className="login-page-bg">
        <div className="container min-vh-100 d-flex flex-column align-items-center justify-content-center py-4">
          <div className="card login-card w-100">
            <div className="card-body p-4 p-sm-5">
              {/* Logo & Judul Brand */}
              <div className="text-center mb-4">
                <div className="brand-logo-wrap">
                  {!logoError ? (
                    <img
                      src="/images/logo-visa.png"
                      alt="Logo PT Visa Indo"
                      onError={() => setLogoError(true)}
                    />
                  ) : (
                    <span className="fw-bold text-primary fs-4">VI</span>
                  )}
                </div>
                <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-1 mb-2 fw-semibold">
                  PT VISA INDO
                </span>
                <h4 className="fw-bold text-dark mb-1">Form Login Visa Indo</h4>
                <p className="text-muted small mb-0">
                  Masuk ke Panel Administrator untuk mengelola konten website
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label
                    className="form-label fw-semibold small text-secondary"
                    htmlFor="email"
                  >
                    Email Administrator
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light text-secondary">
                      <i className="bi bi-envelope" />
                    </span>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      autoComplete="email"
                      placeholder="admin@visaindo.co.id"
                      className={`form-control ${
                        errors.email ? "is-invalid" : ""
                      }`}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email)
                          setErrors((prev) => ({ ...prev, email: "" }));
                      }}
                    />
                    {errors.email && (
                      <div className="invalid-feedback">{errors.email}</div>
                    )}
                  </div>
                </div>

                <div className="mb-3">
                  <label
                    className="form-label fw-semibold small text-secondary"
                    htmlFor="password"
                  >
                    Password
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light text-secondary">
                      <i className="bi bi-lock" />
                    </span>
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      name="password"
                      autoComplete="current-password"
                      placeholder="Masukkan password"
                      className={`form-control ${
                        errors.password ? "is-invalid" : ""
                      }`}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errors.password)
                          setErrors((prev) => ({ ...prev, password: "" }));
                      }}
                    />
                    <button
                      className="btn btn-outline-secondary"
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label="Tampilkan atau sembunyikan password"
                      title="Tampilkan / Sembunyikan Password"
                    >
                      <i
                        className={`bi ${
                          showPassword ? "bi-eye-slash" : "bi-eye"
                        }`}
                      />
                    </button>
                    {errors.password && (
                      <div className="invalid-feedback">{errors.password}</div>
                    )}
                  </div>
                </div>

                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="remember"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                    />
                    <label
                      className="form-check-label small text-secondary"
                      htmlFor="remember"
                    >
                      Ingat saya
                    </label>
                  </div>
                  <Link
                    href="/"
                    className="small text-decoration-none text-primary"
                  >
                    <i className="bi bi-arrow-left" /> Ke Beranda
                  </Link>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-login w-100 text-white"
                  disabled={isSubmitting}
                >
                  <i className="bi bi-box-arrow-in-right me-1" />{" "}
                  {isSubmitting ? "Memproses..." : "Masuk Sekarang"}
                </button>
              </form>
            </div>
          </div>

          <p
            className="text-white-50 small mt-3 mb-0 position-relative"
            style={{ zIndex: 1 }}
          >
            &copy; {new Date().getFullYear()} PT Visa Indo. Powered by
            NathanVbn.
          </p>
        </div>
      </div>
    </>
  );
}