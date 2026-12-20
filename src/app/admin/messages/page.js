"use client";

import { useEffect, useState } from "react";
import { DEFAULT_SITE_DATA, loadSiteData, saveSiteData } from "@/data/siteStore";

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

function formatDateTime(isoString) {
  if (!isoString) return { dateStr: "-", timeStr: "-" };
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return { dateStr: isoString, timeStr: "" };
  const dateStr = d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const timeStr = d.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return { dateStr, timeStr: `${timeStr} WIB` };
}

export default function AdminMessagesPage() {
  const [data, setData] = useState(DEFAULT_SITE_DATA);
  const [targetFilter, setTargetFilter] = useState("");
  const [selectedMessage, setSelectedMessage] = useState(null);

  useEffect(() => {
    const syncData = () => setData(loadSiteData());
    syncData();

    window.addEventListener("ptvisaindo:data-updated", syncData);
    window.addEventListener("storage", syncData);
    return () => {
      window.removeEventListener("ptvisaindo:data-updated", syncData);
      window.removeEventListener("storage", syncData);
    };
  }, []);

  const messages = [...(data.messages || [])].sort(
    (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
  );

  const unreadCount = messages.filter((m) => m && !m.is_read).length;

  const branchTargets = Array.from(
    new Set(messages.map((m) => m?.branch_target).filter(Boolean))
  );

  const filteredMessages = targetFilter
    ? messages.filter((m) => m?.branch_target === targetFilter)
    : messages;

  function markAsRead(id) {
    const latest = loadSiteData();
    const updatedMessages = (latest.messages || []).map((m) =>
      String(m.id) === String(id) ? { ...m, is_read: true } : m
    );
    const updated = { ...latest, messages: updatedMessages };

    if (!saveSiteData(updated)) {
      emitFlash("error", "Gagal memperbarui status pesan.");
      return;
    }

    setData(updated);
    setSelectedMessage((prev) =>
      prev && String(prev.id) === String(id) ? { ...prev, is_read: true } : prev
    );
    emitFlash("success", "Pesan ditandai sudah dibaca.");
  }

  function openDetailModal(msg) {
    setSelectedMessage(msg);
    if (!msg.is_read) {
      markAsRead(msg.id);
    }
  }

  function handleDelete(id) {
    if (!window.confirm("Hapus pesan ini?")) return;
    const latest = loadSiteData();
    const updatedMessages = (latest.messages || []).filter(
      (m) => String(m.id) !== String(id)
    );
    const updated = { ...latest, messages: updatedMessages };

    if (!saveSiteData(updated)) {
      emitFlash("error", "Gagal menghapus pesan masuk.");
      return;
    }

    setData(updated);
    if (selectedMessage && String(selectedMessage.id) === String(id)) {
      setSelectedMessage(null);
    }
    emitFlash("success", "Pesan masuk berhasil dihapus.");
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">Pesan Masuk</h3>
          <p className="text-muted mb-0">
            Daftar pesan dari pengunjung yang dikirim ke Kantor Pusat maupun
            Kantor Cabang
          </p>
        </div>
        {unreadCount > 0 && (
          <span className="badge bg-danger fs-6">{unreadCount} Pesan Baru</span>
        )}
      </div>

      <div className="card shadow-sm">
        <div className="card-header bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <h5 className="mb-0">
            <i className="bi bi-envelope-paper me-1" /> Kotak Masuk
          </h5>

          <div className="d-flex align-items-center gap-2">
            <select
              className="form-select form-select-sm"
              value={targetFilter}
              onChange={(e) => setTargetFilter(e.target.value)}
            >
              <option value="">Semua Tujuan (Pusat &amp; Cabang)</option>
              {branchTargets.map((target) => (
                <option key={target} value={target}>
                  {target}
                </option>
              ))}
            </select>
            {targetFilter && (
              <button
                type="button"
                onClick={() => setTargetFilter("")}
                className="btn btn-sm btn-outline-secondary"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th width="145">Waktu</th>
                <th>Pengirim</th>
                <th>Tujuan Kantor</th>
                <th>Isi Pesan</th>
                <th width="105">Status</th>
                <th width="145" className="text-end">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredMessages.length > 0 ? (
                filteredMessages.map((msg) => {
                  const { dateStr, timeStr } = formatDateTime(msg.created_at);
                  const isPusat = (msg.branch_target || "")
                    .toLowerCase()
                    .includes("pusat");
                  const rawMessage = msg.message || "";
                  const preview =
                    rawMessage.length > 120
                      ? `${rawMessage.slice(0, 120)}...`
                      : rawMessage;

                  return (
                    <tr
                      key={msg.id}
                      className={!msg.is_read ? "table-warning" : ""}
                    >
                      <td className="small text-muted">
                        {dateStr}
                        <br />
                        {timeStr}
                      </td>
                      <td>
                        <div className="fw-semibold">{msg.name}</div>
                        {msg.company && (
                          <div className="small text-muted">
                            <i className="bi bi-building me-1" />
                            {msg.company}
                          </div>
                        )}
                        <div className="small">
                          {msg.sender_email && (
                            <a href={`mailto:${msg.sender_email}`}>
                              {msg.sender_email}
                            </a>
                          )}
                          {msg.sender_email && msg.sender_phone && " • "}
                          {msg.sender_phone && (
                            <a href={`tel:${msg.sender_phone}`}>
                              {msg.sender_phone}
                            </a>
                          )}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            isPusat ? "bg-primary" : "bg-info text-dark"
                          }`}
                        >
                          {msg.branch_target || "-"}
                        </span>
                        {msg.department && (
                          <span className="badge bg-light text-dark border ms-1">
                            {msg.department}
                          </span>
                        )}
                        {msg.is_urgent && (
                          <span className="badge bg-danger ms-1">Urgent</span>
                        )}
                        {msg.target_email && (
                          <div className="small text-muted mt-1">
                            {msg.target_email}
                          </div>
                        )}
                      </td>
                      <td>
                        <div
                          style={{
                            maxWidth: 320,
                            whiteSpace: "pre-line",
                          }}
                        >
                          {preview}
                        </div>
                      </td>
                      <td>
                        {msg.is_read ? (
                          <span className="badge bg-secondary">Dibaca</span>
                        ) : (
                          <span className="badge bg-danger">Baru</span>
                        )}
                      </td>
                      <td className="text-end">
                        <button
                          type="button"
                          onClick={() => openDetailModal(msg)}
                          className="btn btn-sm btn-outline-dark me-1"
                          title="Baca Lengkap"
                        >
                          <i className="bi bi-eye" />
                        </button>

                        {!msg.is_read && (
                          <button
                            type="button"
                            onClick={() => markAsRead(msg.id)}
                            className="btn btn-sm btn-outline-success me-1"
                            title="Tandai Sudah Dibaca"
                          >
                            <i className="bi bi-check2" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDelete(msg.id)}
                          className="btn btn-sm btn-outline-danger"
                          title="Hapus"
                        >
                          <i className="bi bi-trash" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-4 text-muted">
                    Belum ada pesan masuk.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL DETAIL PESAN */}
      {selectedMessage && (
        <div
          className="modal fade show d-block"
          role="dialog"
          aria-modal="true"
          tabIndex={-1}
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  Detail Pesan dari {selectedMessage.name}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Tutup"
                  onClick={() => setSelectedMessage(null)}
                />
              </div>
              <div className="modal-body">
                <p className="mb-1">
                  <strong>Perusahaan:</strong> {selectedMessage.company || "-"}
                </p>
                <p className="mb-1">
                  <strong>Email Pengirim:</strong>{" "}
                  {selectedMessage.sender_email || "-"}
                </p>
                <p className="mb-1">
                  <strong>No. Telepon:</strong>{" "}
                  {selectedMessage.sender_phone || "-"}
                </p>
                <p className="mb-3">
                  <strong>Tujuan Kantor:</strong>{" "}
                  {selectedMessage.branch_target || "-"}{" "}
                  {selectedMessage.target_email
                    ? `(${selectedMessage.target_email})`
                    : ""}
                </p>
                {(selectedMessage.department || selectedMessage.is_urgent) && (
                  <p className="mb-3">
                    <strong>Prioritas AI:</strong>{" "}
                    {selectedMessage.department && (
                      <span className="badge bg-light text-dark border me-1">
                        {selectedMessage.department}
                      </span>
                    )}
                    {selectedMessage.is_urgent && (
                      <span className="badge bg-danger">Urgent</span>
                    )}
                  </p>
                )}
                <hr />
                <p className="fw-semibold mb-1">Isi Pesan:</p>
                <div
                  className="p-3 bg-light rounded border"
                  style={{ whiteSpace: "pre-line" }}
                >
                  {selectedMessage.message || "-"}
                </div>
              </div>
              <div className="modal-footer">
                {selectedMessage.sender_email && (
                  <a
                    href={`mailto:${
                      selectedMessage.sender_email
                    }?subject=${encodeURIComponent(
                      "Re: Permintaan Informasi PT Visa Indo"
                    )}`}
                    className="btn btn-primary"
                  >
                    <i className="bi bi-reply me-1" /> Balas via Email
                  </a>
                )}
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setSelectedMessage(null)}
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}