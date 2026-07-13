export default function NetworkBadge({ network }: { network: string }) {
  const label = network === "facebook" ? "Facebook" : "Zalo OA";
  return (
    <span className={`network-badge ${network}`} aria-label={label}>
      {label}
    </span>
  );
}
