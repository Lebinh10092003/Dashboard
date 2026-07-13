"use client";

import { useEffect, useRef, useState } from "react";

interface ConnectorModalProps {
  onClose: () => void;
  onSaved: () => void;
}

export default function ConnectorModal({ onClose, onSaved }: ConnectorModalProps) {
  const [form, setForm] = useState({
    provider: "facebook" as "facebook" | "zalo",
    name: "",
    externalId: "",
    accessToken: "",
    apiVersion: "v25.0",
    syncInterval: 60,
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const firstInputRef = useRef<HTMLInputElement>(null);

  // Focus first input on mount; close on Escape
  useEffect(() => {
    firstInputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function submit(testOnly: boolean) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/connectors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, testOnly }),
      });
      const result = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok)
        throw new Error(result.error ?? "Không kết nối được");
      if (testOnly) setMessage("Kết nối API hợp lệ.");
      else onSaved();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Có lỗi xảy ra");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="connector-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="connector-title"
      >
        <div className="modal-head">
          <div>
            <h2 id="connector-title">Thêm kênh dữ liệu</h2>
            <p>Token được gửi trực tiếp tới máy chủ và mã hóa trước khi lưu.</p>
          </div>
          <button onClick={onClose} aria-label="Đóng modal">
            ×
          </button>
        </div>

        <div className="connector-form">
          <label>
            <span>Nền tảng</span>
            <select
              value={form.provider}
              onChange={(e) =>
                setForm({
                  ...form,
                  provider: e.target.value as "facebook" | "zalo",
                  apiVersion:
                    e.target.value === "facebook" ? "v25.0" : "v2.0",
                })
              }
            >
              <option value="facebook">Facebook Page</option>
              <option value="zalo">Zalo Official Account</option>
            </select>
          </label>

          <label>
            <span>Tên hiển thị</span>
            <input
              ref={firstInputRef}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ví dụ: FermatTech"
              autoComplete="off"
            />
          </label>

          <label>
            <span>
              {form.provider === "facebook" ? "Facebook Page ID" : "Zalo OA ID"}
            </span>
            <input
              value={form.externalId}
              onChange={(e) => setForm({ ...form, externalId: e.target.value })}
              placeholder="Nhập ID của Page/OA"
              autoComplete="off"
            />
          </label>

          {form.provider === "facebook" && (
            <label>
              <span>Graph API version</span>
              <input
                value={form.apiVersion}
                onChange={(e) =>
                  setForm({ ...form, apiVersion: e.target.value })
                }
              />
            </label>
          )}

          <label className="full">
            <span>Access Token</span>
            <input
              type="password"
              value={form.accessToken}
              onChange={(e) =>
                setForm({ ...form, accessToken: e.target.value })
              }
              placeholder="Token phải có quyền đọc bài viết và chỉ số"
              autoComplete="new-password"
            />
            <small>
              Không lưu trong trình duyệt. Sau khi gửi, token được mã hóa
              AES-GCM.
            </small>
          </label>

          <label>
            <span>Chu kỳ đồng bộ khi dashboard đang mở</span>
            <select
              value={form.syncInterval}
              onChange={(e) =>
                setForm({ ...form, syncInterval: Number(e.target.value) })
              }
            >
              <option value={15}>15 phút</option>
              <option value={30}>30 phút</option>
              <option value={60}>60 phút</option>
              <option value={360}>6 giờ</option>
            </select>
          </label>

          {message && (
            <p
              className={`connector-message ${message.includes("hợp lệ") ? "ok" : ""}`}
              role="alert"
            >
              {message}
            </p>
          )}
        </div>

        <div className="modal-footer">
          <button
            className="primary-outline"
            onClick={() => void submit(true)}
            disabled={busy}
          >
            Kiểm tra kết nối
          </button>
          <button
            className="sync-btn compact"
            onClick={() => void submit(false)}
            disabled={busy}
          >
            {busy ? "Đang xử lý..." : "Lưu và kết nối"}
          </button>
        </div>
      </div>
    </div>
  );
}
