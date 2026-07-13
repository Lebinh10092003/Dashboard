"use client";

import { useMemo } from "react";
import NetworkBadge from "./NetworkBadge";
import { formatNumber } from "../lib/format";

type ViewPost = {
  network: "facebook" | "zalo";
  page: string;
  likes: number;
  comments: number;
  shares: number;
  reach: number;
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

interface ReportsViewProps {
  posts: ViewPost[];
  summary: Summary;
  onPush: () => void;
}

export default function ReportsView({ posts, summary, onPush }: ReportsViewProps) {
  const rows = useMemo(
    () =>
      Array.from(
        posts
          .reduce(
            (map, post) => {
              const item = map.get(post.page) ?? {
                name: post.page,
                network: post.network,
                posts: 0,
                reach: 0,
                interaction: 0,
              };
              item.posts++;
              item.reach += post.reach;
              item.interaction += post.likes + post.comments + post.shares;
              map.set(post.page, item);
              return map;
            },
            new Map<
              string,
              {
                name: string;
                network: string;
                posts: number;
                reach: number;
                interaction: number;
              }
            >()
          )
          .values()
      ),
    [posts]
  );

  function exportCsv() {
    const header = "Kênh,Nền tảng,Số bài,Tiếp cận,Tương tác\n";
    const csv =
      header +
      rows
        .map((r) => [r.name, r.network, r.posts, r.reach, r.interaction].join(","))
        .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bao-cao-tuong-tac.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const best = [...rows].sort((a, b) => b.interaction - a.interaction)[0];

  return (
    <section className="workspace-view">
      <div className="view-summary">
        <div>
          <h2>Báo cáo theo kênh</h2>
          <p>So sánh số liệu thật giữa các Facebook Page và Zalo OA.</p>
        </div>
        <div className="view-actions">
          <button className="primary-outline" onClick={exportCsv}>
            ↓ Tải CSV
          </button>
          <button className="sync-btn compact" onClick={onPush}>
            Đẩy sang Google Sheets
          </button>
        </div>
      </div>

      <div className="report-kpis">
        <article>
          <span>Kênh hiệu quả nhất</span>
          <strong>{best?.name ?? "Chưa có dữ liệu"}</strong>
          <p>{formatNumber(best?.interaction ?? 0)} tương tác</p>
        </article>
        <article>
          <span>Tổng tiếp cận</span>
          <strong>{formatNumber(summary.reach)}</strong>
          <p>Trên {rows.length} kênh</p>
        </article>
        <article>
          <span>Tổng bài đã lưu</span>
          <strong>{formatNumber(summary.posts)}</strong>
          <p>Dữ liệu lịch sử</p>
        </article>
      </div>

      <div className="panel report-table">
        <div className="panel-head">
          <div>
            <h2>Bảng tổng hợp</h2>
            <p>Cập nhật từ dữ liệu API gần nhất</p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="detail-table">
            <thead>
              <tr>
                <th>Kênh</th>
                <th>Nền tảng</th>
                <th>Số bài</th>
                <th>Tiếp cận</th>
                <th>Tương tác</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.name}>
                  <td>
                    <strong>{row.name}</strong>
                  </td>
                  <td>
                    <NetworkBadge network={row.network} />
                  </td>
                  <td>{row.posts}</td>
                  <td>{formatNumber(row.reach)}</td>
                  <td>
                    <strong>{formatNumber(row.interaction)}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && (
          <div className="empty-state">Chưa có dữ liệu để lập báo cáo.</div>
        )}
      </div>
    </section>
  );
}
