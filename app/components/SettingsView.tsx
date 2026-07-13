"use client";

import { initials } from "../lib/format";

type AuthUser = { email: string; displayName: string };
type SheetConfig = {
  endpoint: string;
  sheetName: string;
  secret: string;
  connected: boolean;
};

interface SettingsViewProps {
  config: SheetConfig;
  setConfig: (value: SheetConfig) => void;
  onSave: () => void;
  onTest: () => void;
  onShowCode: () => void;
  testing: boolean;
  user: AuthUser;
}

export default function SettingsView({
  config,
  setConfig,
  onSave,
  onTest,
  onShowCode,
  testing,
  user,
}: SettingsViewProps) {
  return (
    <section className="workspace-view settings-view">
      <div className="view-summary">
        <div>
          <h2>Cài đặt hệ thống</h2>
          <p>Google Sheets, tài khoản và thông tin bảo mật.</p>
        </div>
        <span className={`connection-pill ${config.connected ? "ready" : ""}`}>
          <i />
          {config.connected
            ? "Google Sheets đã kết nối"
            : "Google Sheets chưa kết nối"}
        </span>
      </div>

      <div className="settings-layout">
        <article className="panel settings-card">
          <div className="settings-title">
            <span className="sheet-logo" aria-hidden="true">▦</span>
            <div>
              <h3>Kết nối Google Sheets</h3>
              <p>
                URL và mã bí mật được lưu trên máy chủ, mã bí mật được mã hóa.
              </p>
            </div>
          </div>

          <div className="setup-steps">
            <span>1</span>
            <p>Mở Google Sheet → Tiện ích mở rộng → Apps Script.</p>
            <span>2</span>
            <p>Dán đoạn mã, thay Sheet ID và mã bí mật.</p>
            <span>3</span>
            <p>Triển khai Web app rồi nhập URL và mã bí mật bên dưới.</p>
          </div>

          <button className="code-button" onClick={onShowCode}>
            ‹/› Xem và sao chép mã Apps Script
          </button>

          <div className="form-grid">
            <label>
              <span>URL Web app của Apps Script</span>
              <input
                value={config.endpoint}
                onChange={(e) =>
                  setConfig({ ...config, endpoint: e.target.value })
                }
                placeholder="https://script.google.com/macros/s/.../exec"
                type="url"
                autoComplete="url"
              />
            </label>
            <label>
              <span>Tên bảng báo cáo</span>
              <input
                value={config.sheetName}
                onChange={(e) =>
                  setConfig({ ...config, sheetName: e.target.value })
                }
                placeholder="Dashboard MXH"
              />
            </label>
            <label>
              <span>
                Mã bí mật{" "}
                {config.connected && "(để trống nếu không đổi)"}
              </span>
              <input
                type="password"
                value={config.secret}
                onChange={(e) =>
                  setConfig({ ...config, secret: e.target.value })
                }
                placeholder="Trùng với SECRET_KEY trong Apps Script"
                autoComplete="current-password"
              />
            </label>
          </div>

          <div className="form-actions">
            <button
              className="primary-outline"
              onClick={onTest}
              disabled={testing}
            >
              {testing ? "Đang kiểm tra..." : "Lưu và kiểm tra"}
            </button>
            <button
              className="sync-btn compact"
              onClick={onSave}
              disabled={testing}
            >
              Lưu cấu hình
            </button>
          </div>
        </article>

        <aside className="settings-side">
          <article className="panel account-card">
            <div className="avatar large">{initials(user.displayName)}</div>
            <h3>{user.displayName}</h3>
            <p>{user.email}</p>
            <span>Quản trị viên</span>
            <a href="/signout-with-chatgpt?return_to=%2F">Đăng xuất</a>
          </article>

          <article className="panel security-card">
            <span aria-hidden="true">✓</span>
            <h3>Bảo mật đang bật</h3>
            <ul>
              <li>Đăng nhập bằng ChatGPT</li>
              <li>Token mã hóa AES-GCM</li>
              <li>Dữ liệu tách riêng theo tài khoản</li>
              <li>API kiểm tra quyền phía máy chủ</li>
            </ul>
          </article>
        </aside>
      </div>
    </section>
  );
}
