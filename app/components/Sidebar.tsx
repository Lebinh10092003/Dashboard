import Icon, { IconName } from "./Icon";
import { initials, formatDate } from "../lib/format";

type Connector = {
  id: number;
  provider: "facebook" | "zalo";
  name: string;
  status: string;
  lastSyncedAt?: string | null;
  syncInterval: number;
};

type AuthUser = { email: string; displayName: string };

const navItems = [
  ["grid", "Tổng quan"],
  ["post", "Bài đăng"],
  ["database", "Kênh dữ liệu"],
  ["report", "Báo cáo"],
  ["settings", "Cài đặt"],
] as const;

interface SidebarProps {
  active: string;
  onNav: (label: string) => void;
  sources: Connector[];
  user: AuthUser;
}

export default function Sidebar({ active, onNav, sources, user }: SidebarProps) {
  const connectedCount = sources.filter((s) => s.status === "connected").length;
  const hasError = sources.some((s) => s.status === "error");
  const lastSync = sources[0]?.lastSyncedAt;

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">
          <i /><i /><i />
        </span>
        <span>Fermat Social</span>
      </div>

      <nav aria-label="Điều hướng chính">
        {navItems.map(([icon, label]) => (
          <button
            key={label}
            className={`nav-item ${active === label ? "active" : ""}`}
            onClick={() => onNav(label)}
            aria-current={active === label ? "page" : undefined}
          >
            <Icon name={icon as IconName} size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="source-summary">
        <div className="source-head">
          <span>Nguồn dữ liệu</span>
          <strong>
            {connectedCount}/{sources.length}
          </strong>
        </div>
        <p>
          <i
            className={`status-dot${hasError ? " has-error" : ""}`}
            aria-hidden="true"
          />
          {sources.length ? "Hệ thống đã cấu hình" : "Chưa có kết nối"}
        </p>
        <small>
          {lastSync
            ? `Cập nhật: ${formatDate(lastSync)}`
            : "Hãy thêm Page/OA"}
        </small>
      </div>

      <div className="profile">
        <div className="avatar" aria-hidden="true">
          {initials(user.displayName)}
        </div>
        <div>
          <strong title={user.displayName}>{user.displayName}</strong>
          <span>Quản trị viên</span>
        </div>
        <a
          href="/signout-with-chatgpt?return_to=%2F"
          aria-label="Đăng xuất"
          title="Đăng xuất"
        >
          ↪
        </a>
      </div>
    </aside>
  );
}
