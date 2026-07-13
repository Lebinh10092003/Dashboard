"use client";

import { useMemo } from "react";

type ViewPost = {
  network: "facebook" | "zalo";
  date: string;
  likes: number;
  comments: number;
  shares: number;
};

export default function TrendChart({ posts }: { posts: ViewPost[] }) {
  const points = useMemo(() => {
    const grouped = new Map<string, { fb: number; zalo: number }>();
    for (const post of posts) {
      const key = post.date.slice(0, 5);
      const item = grouped.get(key) ?? { fb: 0, zalo: 0 };
      const val = post.likes + post.comments + post.shares;
      if (post.network === "facebook") item.fb += val;
      else item.zalo += val;
      grouped.set(key, item);
    }
    const rows = Array.from(grouped.entries())
      .slice(-14)
      .map(([d, values]) => ({ d, ...values }));
    return rows.length ? rows : [{ d: "--", fb: 0, zalo: 0 }];
  }, [posts]);

  const W = 760;
  const H = 220;
  const PAD_L = 34;
  const PAD_R = 20;
  const PAD_T = 12;
  const PAD_B = 28;

  const max = Math.max(10, ...points.flatMap((p) => [p.fb, p.zalo]));
  const xFn = (i: number) =>
    PAD_L + i * ((W - PAD_L - PAD_R) / Math.max(1, points.length - 1));
  const yFn = (v: number) =>
    H - PAD_B - (v / max) * (H - PAD_T - PAD_B);

  const gridRatios = [0, 0.25, 0.5, 0.75, 1];

  // Build smooth polyline via straight segments (simple & consistent)
  const fbPts = points.map((p, i) => `${xFn(i)},${yFn(p.fb)}`).join(" ");
  const zaloPts = points.map((p, i) => `${xFn(i)},${yFn(p.zalo)}`).join(" ");

  return (
    <div className="chart-wrap">
      <svg
        className="trend-chart"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Xu hướng tương tác Facebook và Zalo OA theo ngày"
      >
        {/* Grid lines */}
        {gridRatios.map((r) => (
          <line
            key={r}
            x1={PAD_L}
            y1={yFn(max * r)}
            x2={W - PAD_R}
            y2={yFn(max * r)}
            className="grid-line"
          />
        ))}

        {/* Lines */}
        <polyline points={fbPts} className="line facebook-line" />
        <polyline points={zaloPts} className="line zalo-line" />

        {/* Dots & labels */}
        {points.map((p, i) => (
          <g key={`${p.d}-${i}`}>
            <circle cx={xFn(i)} cy={yFn(p.fb)} r={3.5} className="dot fb-dot">
              <title>Facebook {p.d}: {p.fb}</title>
            </circle>
            <circle cx={xFn(i)} cy={yFn(p.zalo)} r={3.5} className="dot zalo-dot">
              <title>Zalo OA {p.d}: {p.zalo}</title>
            </circle>
            {(points.length <= 10 || i % 2 === 0) && (
              <text
                x={xFn(i)}
                y={H - 5}
                textAnchor="middle"
                className="axis-label date-label"
              >
                {p.d}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}
