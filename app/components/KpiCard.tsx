import Icon, { IconName } from "./Icon";
import { formatNumber } from "../lib/format";

interface KpiCardProps {
  label: string;
  value: number;
  icon: IconName;
  tone: "blue" | "cyan" | "green" | "purple";
  subtitle?: string;
}

export default function KpiCard({ label, value, icon, tone, subtitle }: KpiCardProps) {
  return (
    <article className="kpi-card">
      <div className={`metric-icon ${tone}`} aria-hidden="true">
        <Icon name={icon} size={18} />
      </div>
      <div className="metric-copy">
        <span>{label}</span>
        <strong aria-label={`${label}: ${value}`}>{formatNumber(value)}</strong>
        <p>
          <b>● Dữ liệu API</b>
          <em>{subtitle ?? "đã lưu trên hệ thống"}</em>
        </p>
      </div>
    </article>
  );
}
