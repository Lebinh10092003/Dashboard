"use client";

import { useMemo, useState } from "react";
import NetworkBadge from "./NetworkBadge";
import Icon from "./Icon";
import { formatNumber } from "../lib/format";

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

const PAGE_SIZE = 20;

export default function PostsView({ posts }: { posts: ViewPost[] }) {
  const [query, setQuery] = useState("");
  const [network, setNetwork] = useState("all");
  const [sort, setSort] = useState("interaction");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return [...posts]
      .filter(
        (p) =>
          (network === "all" || p.network === network) &&
          `${p.page} ${p.content}`.toLowerCase().includes(q)
      )
      .sort((a, b) =>
        sort === "newest"
          ? b.publishedAt.localeCompare(a.publishedAt)
          : (b.likes + b.comments + b.shares) - (a.likes + a.comments + a.shares)
      );
  }, [posts, query, network, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Reset to page 1 when filters change
  const handleQueryChange = (val: string) => { setQuery(val); setPage(1); };
  const handleNetworkChange = (val: string) => { setNetwork(val); setPage(1); };
  const handleSortChange = (val: string) => { setSort(val); setPage(1); };

  return (
    <section className="workspace-view">
      <div className="view-summary">
        <div>
          <h2>Hiệu quả bài đăng</h2>
          <p>Dữ liệu thật được thu thập từ các API đã kết nối.</p>
        </div>
        <div className="mini-stat">
          <span>Bài đang hiển thị</span>
          <strong>{filtered.length}</strong>
        </div>
      </div>

      <div className="filter-bar">
        <label className="search-box">
          <span aria-hidden="true"><Icon name="search" size={16} /></span>
          <input
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Tìm theo nội dung hoặc tên trang..."
            aria-label="Tìm kiếm bài đăng"
          />
        </label>

        <select
          value={network}
          onChange={(e) => handleNetworkChange(e.target.value)}
          aria-label="Lọc nền tảng"
        >
          <option value="all">Tất cả nền tảng</option>
          <option value="facebook">Facebook</option>
          <option value="zalo">Zalo OA</option>
        </select>

        <select
          value={sort}
          onChange={(e) => handleSortChange(e.target.value)}
          aria-label="Sắp xếp"
        >
          <option value="interaction">Tương tác cao nhất</option>
          <option value="newest">Mới nhất</option>
        </select>
      </div>

      <div className="panel data-table-panel">
        <div className="table-wrap">
          <table className="detail-table">
            <thead>
              <tr>
                <th>Mã</th>
                <th>Kênh / Ngày đăng</th>
                <th>Nội dung</th>
                <th>Tiếp cận</th>
                <th>Thích</th>
                <th>Bình luận</th>
                <th>Chia sẻ</th>
                <th>Tổng</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((post) => (
                <tr key={`${post.network}-${post.id}`}>
                  <td>
                    <code>{post.id.slice(0, 16)}</code>
                  </td>
                  <td>
                    <div className="channel-date">
                      <NetworkBadge network={post.network} />
                      <strong>{post.page}</strong>
                      <small>{post.date}</small>
                    </div>
                  </td>
                  <td>
                    <p className="detail-copy">
                      {post.permalink ? (
                        <a href={post.permalink} target="_blank" rel="noreferrer">
                          {post.content}
                        </a>
                      ) : (
                        post.content
                      )}
                    </p>
                  </td>
                  <td>{formatNumber(post.reach)}</td>
                  <td>{formatNumber(post.likes)}</td>
                  <td>{formatNumber(post.comments)}</td>
                  <td>{formatNumber(post.shares)}</td>
                  <td>
                    <strong className="total-cell">
                      {formatNumber(post.likes + post.comments + post.shares)}
                    </strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!filtered.length && (
          <div className="empty-state">
            <strong>Chưa có bài đăng</strong>
            Hãy thêm kênh dữ liệu và bấm Đồng bộ dữ liệu.
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="table-footer">
            <span>
              Trang {page}/{totalPages} · {filtered.length} bài
            </span>
            <div>
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                aria-label="Trang trước"
              >
                <Icon name="chevron-left" size={12} />
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const p = Math.min(
                  Math.max(1, page - 2) + i,
                  totalPages
                );
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={p === page ? "current" : ""}
                    aria-label={`Trang ${p}`}
                    aria-current={p === page ? "page" : undefined}
                  >
                    {p}
                  </button>
                );
              })}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                aria-label="Trang sau"
              >
                <Icon name="chevron-right" size={12} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
