"use client";

import { useState } from "react";
import NetworkBadge from "./NetworkBadge";
import Icon from "./Icon";
import ConfirmModal from "./ConfirmModal";
import { formatDate } from "../lib/format";

type Connector = {
  id: number;
  provider: "facebook" | "zalo";
  name: string;
  externalId: string;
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

interface SourcesViewProps {
  sources: Connector[];
  history: SyncRun[];
  onAdd: () => void;
  onSync: (id: number) => void;
  onDelete: (id: number) => void;
}

export default function SourcesView({
  sources,
  history,
  onAdd,
  onSync,
  onDelete,
}: SourcesViewProps) {
  const [confirmId, setConfirmId] = useState<number | null>(null);

  const handleDeleteConfirm = () => {
    if (confirmId !== null) {
      onDelete(confirmId);
      setConfirmId(null);
    }
  };

  return (
    <section className="workspace-view">
      <div className="view-summary">
        <div>
          <h2>Kênh dữ liệu</h2>
          <p>Access Token được mã hóa trước khi lưu vào cơ sở dữ liệu.</p>
        </div>
        <button className="sync-btn compact" onClick={onAdd}>
          ＋ Thêm kênh dữ liệu
        </button>
      </div>

      <div className="connection-note success-note">
        <span aria-hidden="true">✓</span>
        <div>
          <strong>Sẵn sàng kết nối API thật.</strong>
          <p>
            Facebook hỗ trợ lượt thích, bình luận, chia sẻ, tiếp cận khi token
            có đủ quyền. Zalo OA lấy bài viết và các chỉ số được Official
            Account API trả về.
          </p>
        </div>
      </div>

      {sources.length ? (
        <div className="source-grid">
          {sources.map((src) => (
            <article className="source-card" key={src.id}>
              <div className="source-card-head">
                <i className={`network-logo ${src.provider}`}>
                  {src.provider === "facebook" ? "f" : "Z"}
                </i>
                <div>
                  <NetworkBadge network={src.provider} />
                  <h3>{src.name}</h3>
                  <p>ID: {src.externalId}</p>
                </div>
                <span
                  className={`demo-chip state-${src.status}`}
                  aria-label={`Trạng thái: ${src.status === "connected" ? "Đã kết nối" : "Có lỗi"}`}
                >
                  {src.status === "connected" ? "Đã kết nối" : "Có lỗi"}
                </span>
              </div>

              <div className="source-metrics">
                <div>
                  <span>Chu kỳ</span>
                  <strong>{src.syncInterval} phút</strong>
                </div>
                <div>
                  <span>Đồng bộ gần nhất</span>
                  <strong>{formatDate(src.lastSyncedAt)}</strong>
                </div>
              </div>

              {src.lastError && (
                <p className="source-error">{src.lastError}</p>
              )}

              <div className="source-actions">
                <button
                  onClick={() => setConfirmId(src.id)}
                  aria-label={`Xóa kênh ${src.name}`}
                >
                  Xóa
                </button>
                <button
                  onClick={() => onSync(src.id)}
                  aria-label={`Đồng bộ ngay kênh ${src.name}`}
                >
                  Đồng bộ ngay →
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="panel empty-connectors">
          <div className="placeholder-icon">
            <Icon name="database" size={26} />
          </div>
          <h3>Chưa có nguồn dữ liệu</h3>
          <p>Thêm Facebook Page hoặc Zalo OA để bắt đầu lấy số liệu thật.</p>
          <button className="sync-btn compact" onClick={onAdd}>
            Thêm kết nối đầu tiên
          </button>
        </div>
      )}

      <article className="panel sync-history">
        <div className="panel-head">
          <div>
            <h2>Lịch sử đồng bộ</h2>
            <p>12 lần chạy gần nhất</p>
          </div>
        </div>
        <div className="history-list">
          {history.length ? (
            history.map((run) => (
              <div key={run.id}>
                <span
                  className={`history-dot ${run.status}`}
                  aria-label={`Trạng thái: ${run.status}`}
                />
                <p>
                  <strong>
                    {run.status === "success"
                      ? "Đồng bộ thành công"
                      : run.status === "running"
                      ? "Đang chạy"
                      : "Đồng bộ lỗi"}
                  </strong>
                  <small>
                    {formatDate(run.completedAt ?? run.startedAt)} ·{" "}
                    {run.fetchedCount} bài
                  </small>
                  {run.error && <em>{run.error}</em>}
                </p>
              </div>
            ))
          ) : (
            <p className="empty-history">Chưa có lần đồng bộ nào.</p>
          )}
        </div>
      </article>

      {/* Confirm delete modal */}
      {confirmId !== null && (
        <ConfirmModal
          message={`Xóa kết nối này và toàn bộ dữ liệu đã thu thập từ kênh?`}
          confirmLabel="Xóa kết nối"
          destructive
          onConfirm={handleDeleteConfirm}
          onCancel={() => setConfirmId(null)}
        />
      )}
    </section>
  );
}
