interface StatPillProps {
  label: string;
  value: string | number;
  tooltip?: string;
}

export function StatPill({ label, value, tooltip }: StatPillProps) {
  return (
    <div
      style={{
        display: "inline-flex",
        gap: 8,
        alignItems: "center",
        padding: "6px 10px",
        border: "1px solid #e5e7eb",
        borderRadius: 999,
        fontSize: 13,
        background: "white",
        position: "relative",
        cursor: tooltip ? "help" : "default",
      }}
      title={tooltip}
    >
      <span style={{ color: "#6b7280" }}>{label}:</span>
      <strong>{value}</strong>
    </div>
  );
}
