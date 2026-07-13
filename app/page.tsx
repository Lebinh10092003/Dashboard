"use client";

import { useEffect, useMemo, useState } from "react";
import Sidebar from "./components/Sidebar";
import LoginScreen from "./components/LoginScreen";
import Toast from "./components/Toast";
import ConnectorModal from "./components/ConnectorModal";
import CodeModal from "./components/CodeModal";
import KpiCard from "./components/KpiCard";
import TrendChart from "./components/TrendChart";
import PostsView from "./components/PostsView";
import SourcesView from "./components/SourcesView";
import ReportsView from "./components/ReportsView";
import SettingsView from "./components/SettingsView";
import NetworkBadge from "./components/NetworkBadge";
import Icon from "./components/Icon";
import { formatNumber, daysAgo, startOfQuarter } from "./lib/format";

// ─── Types ────────────────────────────────────────────────────────────────────

type AuthUser = { email: string; displayName: string };

type ViewPost = {
  id: string;
  network: "facebook" | "zalo";
  page: string;
  content: string;
  date: string;
  publishedAt: string;
  likes: number;
  comments: number;
  shares: number;
  reach: number;
  impressions: number;
  permalink: string;
};

type Connector = {
  id: number;
  provider: "facebook" | "zalo";
  name: string;
  externalId: string;
  apiVersion?: string;
  status: string;
  lastError?: string | null;
  lastSyncedAt?: string | null;
  syncInterval: number;
};

type SyncRun = {
  id: number;
  connectorId?: number | null;
  startedAt: string;
  completedAt?: string | null;
  status: string;
  fetchedCount: number;
  error?: string | null;
};

type Summary = {
  interactions: number;
  likes: number;
  comments: number;
  shares: number;
  posts: number;
  reach: number;
  impressions: number;
};

type DashboardData = {
  posts: ViewPost[];
  sources: Connector[];
  history: SyncRun[];
  summary: Summary;
};

type SheetConfig = {
  endpoint: string;
  sheetName: string;
  secret: string;
  connected: boolean;
};

// ─── Constants ────────────────────────────────────────────────────────────────

const EMPTY_DATA: DashboardData = {
  posts: [],
  sources: [],
  history: [],
  summary: { interactions: 0, likes: 0, comments: 0, shares: 0, posts: 0, reach: 0, impressions: 0 },
};

const DATE_RANGES: Record<string, { from?: string; to?: string }> = {
  "Toàn bộ dữ liệu": {},
  "7 ngày gần nhất": { from: daysAgo(7) },
  "30 ngày gần nhất": { from: daysAgo(30) },
  "Quý hiện tại": { from: startOfQuarter() },
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function Home() {
  const [user, setUser] = useState<AuthUser | null | undefined>(undefined);
  const [data, setData] = useState<DashboardData>(EMPTY_DATA);
  const [active, setActive] = useState("Tổng quan");
  const [range, setRange] = useState("Toàn bộ dữ liệu");
  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState("");
  const [showConnector, setShowConnector] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [testing, setTesting] = useState(false);
  const [sheetConfig, setSheetConfig] = useState<SheetConfig>({
    endpoint: "",
    sheetName: "Dashboard MXH",
    secret: "",
    connected: false,
  });

  const [mounted, setMounted] = useState(false);

  // ── Auth check ──────────────────────────────────────────────────────────────

  useEffect(() => {
    setMounted(true);
    void (async () => {
      try {
        const res = await fetch("/api/session", { cache: "no-store" });
        const json = (await res.json()) as { authenticated: boolean; user?: AuthUser };
        setUser(json.authenticated && json.user ? json.user : null);
      } catch {
        setUser(null);
      }
    })();
  }, []);

  // ── Load data when user changes ──────────────────────────────────────────────

  useEffect(() => {
    if (user) void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // ── Reload when date range changes ──────────────────────────────────────────

  useEffect(() => {
    if (user) void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range]);

  // ── Auto-sync timer ──────────────────────────────────────────────────────────

  useEffect(() => {
    if (!user || !data.sources.length) return;
    const minutes = Math.max(15, Math.min(...data.sources.map((s) => s.syncInterval ?? 60)));
    const timer = window.setInterval(() => void syncAll(true), minutes * 60_000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, data.sources.length]);

  // ── Helpers ─────────────────────────────────────────────────────────────────

  function notify(message: string) {
    setToast(message);
  }

  async function loadData() {
    const { from, to } = DATE_RANGES[range] ?? {};
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    const qs = params.toString() ? `?${params}` : "";

    const [dashRes, sheetRes] = await Promise.all([
      fetch(`/api/dashboard${qs}`, { cache: "no-store" }),
      fetch("/api/sheets", { cache: "no-store" }),
    ]);

    if (dashRes.status === 401) { setUser(null); return; }

    const dash = (await dashRes.json()) as {
      ok?: boolean;
      posts?: Array<Record<string, unknown>>;
      sources?: Connector[];
      history?: SyncRun[];
      summary?: Summary;
    };

    if (dash.ok) {
      const mapped = (dash.posts ?? []).map((p) => ({
        id: String(p.providerPostId),
        network: p.provider as "facebook" | "zalo",
        page: String(p.channelName),
        content: String(p.message ?? ""),
        date: new Date(String(p.publishedAt)).toLocaleDateString("vi-VN"),
        publishedAt: String(p.publishedAt),
        likes: Number(p.likes ?? 0),
        comments: Number(p.comments ?? 0),
        shares: Number(p.shares ?? 0),
        reach: Number(p.reach ?? 0),
        impressions: Number(p.impressions ?? 0),
        permalink: String(p.permalink ?? ""),
      }));
      setData({
        posts: mapped,
        sources: dash.sources ?? [],
        history: dash.history ?? [],
        summary: dash.summary ?? EMPTY_DATA.summary,
      });
    }

    if (sheetRes.ok) {
      const sheet = (await sheetRes.json()) as { config?: { endpoint: string; sheetName: string } | null };
      if (sheet.config) {
        setSheetConfig({ endpoint: sheet.config.endpoint, sheetName: sheet.config.sheetName, secret: "", connected: true });
      }
    }
  }

  async function syncAll(silent = false, connectorId?: number) {
    if (!data.sources.length) {
      setActive("Kênh dữ liệu");
      setShowConnector(true);
      notify("Hãy thêm kênh dữ liệu trước");
      return;
    }
    setSyncing(true);
    try {
      const res = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connectorId }),
      });
      const result = (await res.json()) as { ok?: boolean; partial?: boolean; fetchedTotal?: number; error?: string };
      if (!res.ok && !result.partial) throw new Error(result.error ?? "Đồng bộ thất bại");
      await loadData();
      if (!silent)
        notify(
          result.partial
            ? "Một số kênh đồng bộ lỗi. Xem chi tiết tại Kênh dữ liệu."
            : `Đã cập nhật ${result.fetchedTotal ?? 0} bài đăng`
        );
    } catch (err) {
      if (!silent) notify(err instanceof Error ? err.message : "Đồng bộ thất bại");
    } finally {
      setSyncing(false);
    }
  }

  async function deleteConnector(id: number) {
    const res = await fetch(`/api/connectors?id=${id}`, { method: "DELETE" });
    const result = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) notify(result.error ?? "Không xóa được kết nối");
    else { notify("Đã xóa kết nối"); await loadData(); }
  }

  async function saveSheet(action: "save" | "test") {
    setTesting(true);
    try {
      const res = await fetch("/api/sheets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          endpoint: sheetConfig.endpoint,
          sheetName: sheetConfig.sheetName,
          secret: sheetConfig.secret,
        }),
      });
      const result = (await res.json()) as { ok?: boolean; error?: string; rows?: number };
      if (!res.ok || !result.ok) throw new Error(result.error ?? "Không lưu được cấu hình");
      setSheetConfig({ ...sheetConfig, secret: "", connected: true });
      notify(
        action === "test"
          ? `Kết nối thành công, đã gửi ${result.rows ?? 0} dòng dữ liệu`
          : "Đã lưu cấu hình Google Sheets an toàn"
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : "Kết nối thất bại");
    } finally {
      setTesting(false);
    }
  }

  async function pushSheets() {
    setTesting(true);
    try {
      const res = await fetch("/api/sheets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "push" }),
      });
      const result = (await res.json()) as { ok?: boolean; error?: string; rows?: number };
      if (!res.ok || !result.ok) throw new Error(result.error ?? "Không gửi được dữ liệu");
      notify(`Đã đẩy ${result.rows ?? 0} bài sang Google Sheets`);
    } catch (err) {
      setActive("Cài đặt");
      notify(err instanceof Error ? err.message : "Chưa cấu hình Google Sheets");
    } finally {
      setTesting(false);
    }
  }

  // ── Derived values ───────────────────────────────────────────────────────────

  const facebookInteractions = useMemo(
    () =>
      data.posts
        .filter((p) => p.network === "facebook")
        .reduce((sum, p) => sum + p.likes + p.comments + p.shares, 0),
    [data.posts]
  );
  const zaloInteractions = data.summary.interactions - facebookInteractions;
  const facebookPercent = data.summary.interactions
    ? Math.round((facebookInteractions / data.summary.interactions) * 100)
    : 0;

  // ── Render ───────────────────────────────────────────────────────────────────

  if (!mounted) {
    return null;
  }

  if (user === undefined) {
    return (
      <div className="auth-loading" suppressHydrationWarning>
        <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
        <p>Đang kiểm tra phiên đăng nhập...</p>
      </div>
    );
  }

  if (user === null) return <LoginScreen />;

  return (
    <div className="app-shell">
      <Sidebar
        active={active}
        onNav={setActive}
        sources={data.sources}
        user={user}
      />

      <main className="main-content" id="main-content">
        {/* Topbar */}
        <header className="topbar">
          <div>
            <p className="eyebrow">BÁO CÁO TRUYỀN THÔNG</p>
            <h1>{active === "Tổng quan" ? "Tổng quan tương tác" : active}</h1>
          </div>

          <div className="header-actions">
            <label className="date-filter">
              <Icon name="calendar" size={16} />
              <select
                value={range}
                onChange={(e) => setRange(e.target.value)}
                aria-label="Chọn khoảng thời gian"
              >
                {Object.keys(DATE_RANGES).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>

            <button
              className="sync-btn"
              onClick={() => void syncAll(false)}
              disabled={syncing}
              aria-label={syncing ? "Đang đồng bộ" : "Đồng bộ dữ liệu"}
            >
              <span className={syncing ? "spinning" : ""}>
                <Icon name="refresh" size={16} />
              </span>
              {syncing ? "Đang đồng bộ..." : "Đồng bộ dữ liệu"}
            </button>
          </div>
        </header>

        {/* Views */}
        {active === "Bài đăng" ? (
          <PostsView posts={data.posts} />
        ) : active === "Kênh dữ liệu" ? (
          <SourcesView
            sources={data.sources}
            history={data.history}
            onAdd={() => setShowConnector(true)}
            onSync={(id) => void syncAll(false, id)}
            onDelete={(id) => void deleteConnector(id)}
          />
        ) : active === "Báo cáo" ? (
          <ReportsView
            posts={data.posts}
            summary={data.summary}
            onPush={() => void pushSheets()}
          />
        ) : active === "Cài đặt" ? (
          <SettingsView
            config={sheetConfig}
            setConfig={setSheetConfig}
            onSave={() => void saveSheet("save")}
            onTest={() => void saveSheet("test")}
            onShowCode={() => setShowCode(true)}
            testing={testing}
            user={user}
          />
        ) : (
          /* ─── Tổng quan ──────────────────────────────────────── */
          <>
            {/* KPI Cards */}
            <section className="kpi-grid" aria-label="Chỉ số tổng quan">
              <KpiCard label="Tổng tương tác" value={data.summary.interactions} icon="users"   tone="blue" />
              <KpiCard label="Bình luận"       value={data.summary.comments}     icon="comment" tone="cyan" />
              <KpiCard label="Chia sẻ"         value={data.summary.shares}       icon="share"   tone="green" />
              <KpiCard label="Bài đăng"        value={data.summary.posts}        icon="file"    tone="purple" />
            </section>

            {/* Charts */}
            <section className="analytics-grid">
              <article className="panel chart-panel">
                <div className="panel-head">
                  <div>
                    <h2>Xu hướng tương tác</h2>
                    <p>Tổng lượt thích, bình luận và chia sẻ theo ngày</p>
                  </div>
                  <div className="legend" aria-hidden="true">
                    <span><i className="legend-fb" />Facebook</span>
                    <span><i className="legend-zalo" />Zalo OA</span>
                  </div>
                </div>
                <TrendChart posts={data.posts} />
              </article>

              <article className="panel channel-panel">
                <div className="panel-head">
                  <div>
                    <h2>Phân bổ theo kênh</h2>
                    <p>Tỷ trọng tổng tương tác</p>
                  </div>
                </div>

                <div className="donut-row" aria-hidden="true">
                  <div
                    className="donut live-donut"
                    style={{
                      background: `conic-gradient(var(--blue) 0 ${facebookPercent}%, var(--cyan) ${facebookPercent}% 100%)`,
                    }}
                  >
                    <div>
                      <strong>{formatNumber(data.summary.interactions)}</strong>
                      <span>Tổng tương tác</span>
                    </div>
                  </div>

                  <div className="channel-legend">
                    <div>
                      <i className="fb-bg" />
                      <span>
                        <b>Facebook</b>
                        <strong>{facebookPercent}%</strong>
                        <small>{formatNumber(facebookInteractions)} tương tác</small>
                      </span>
                    </div>
                    <div>
                      <i className="zalo-bg" />
                      <span>
                        <b>Zalo OA</b>
                        <strong>{100 - facebookPercent}%</strong>
                        <small>{formatNumber(zaloInteractions)} tương tác</small>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="insight">
                  <span aria-hidden="true">↗</span>
                  <p>
                    <strong>
                      {data.sources.length
                        ? `${data.sources.length} kênh đang được quản lý`
                        : "Chưa có dữ liệu"}
                    </strong>
                    <br />
                    {data.sources.length
                      ? `Tổng tiếp cận ${formatNumber(data.summary.reach)}.`
                      : "Kết nối Facebook Page hoặc Zalo OA để bắt đầu."}
                  </p>
                </div>
              </article>
            </section>

            {/* Top Posts */}
            <section className="panel posts-panel">
              <div className="panel-head">
                <div>
                  <h2>Top bài đăng</h2>
                  <p>Các nội dung có hiệu quả tốt nhất</p>
                </div>
                <button className="text-btn" onClick={() => setActive("Bài đăng")}>
                  Xem tất cả →
                </button>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Kênh</th>
                      <th>Nội dung bài đăng</th>
                      <th>Lượt thích</th>
                      <th>Bình luận</th>
                      <th>Chia sẻ</th>
                      <th>Tổng tương tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...data.posts]
                      .sort(
                        (a, b) =>
                          (b.likes + b.comments + b.shares) -
                          (a.likes + a.comments + a.shares)
                      )
                      .slice(0, 5)
                      .map((post) => (
                        <tr key={`${post.network}-${post.id}`}>
                          <td>
                            <div className="page-cell">
                              <i className={`network-logo ${post.network}`} aria-hidden="true">
                                {post.network === "facebook" ? "f" : "Z"}
                              </i>
                              <span>
                                <strong>{post.page}</strong>
                                <small>
                                  <NetworkBadge network={post.network} />
                                </small>
                              </span>
                            </div>
                          </td>
                          <td>
                            <p className="post-copy">{post.content}</p>
                          </td>
                          <td>{formatNumber(post.likes)}</td>
                          <td>{formatNumber(post.comments)}</td>
                          <td>{formatNumber(post.shares)}</td>
                          <td>
                            <strong>
                              {formatNumber(post.likes + post.comments + post.shares)}
                            </strong>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              {!data.posts.length && (
                <div className="empty-state">
                  <strong>Chưa có dữ liệu thực tế.</strong>
                  <br />
                  <button
                    className="text-btn"
                    onClick={() => {
                      setActive("Kênh dữ liệu");
                      setShowConnector(true);
                    }}
                  >
                    Thêm kết nối API đầu tiên →
                  </button>
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {/* Toast */}
      {toast && <Toast message={toast} onDismiss={() => setToast("")} />}

      {/* Modals */}
      {showConnector && (
        <ConnectorModal
          onClose={() => setShowConnector(false)}
          onSaved={() => {
            setShowConnector(false);
            notify("Đã kết nối nguồn dữ liệu");
            void loadData();
          }}
        />
      )}
      {showCode && (
        <CodeModal onClose={() => setShowCode(false)} onToast={notify} />
      )}
    </div>
  );
}
