import React from "react";
import { LightbulbIcon } from "../../icons";

interface ChartCardProps {
  title: string;
  children: React.ReactNode;
  explanation?: string;
}

export function ChartCard({ title, children, explanation }: ChartCardProps) {
  return (
    <div
      style={{
        border: "1px solid #e5e7eb",
        borderRadius: 16,
        padding: 14,
        background: "white",
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: 10 }}>{title}</div>
      {children}
      {explanation && (
        <div
          style={{
            marginTop: 12,
            padding: "12px 14px",
            background: "#f9fafb",
            borderRadius: 8,
            fontSize: 14,
            lineHeight: 1.6,
            color: "#374151",
          }}
        >
          <strong
            style={{
              color: "#111827",
              fontSize: 15,
              display: "inline-flex",
              gap: 8,
              alignItems: "center",
            }}
          >
            <LightbulbIcon /> Objašnjenje:
          </strong>{" "}
          <div style={{ marginTop: 6 }}>{explanation}</div>
        </div>
      )}
    </div>
  );
}
