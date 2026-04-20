import React, { useMemo, useRef, useState } from "react";
import { BookIcon, LightbulbIcon } from "../icons";

type Point = { x: number; y: number };

type Props = {
  width?: number;
  height?: number;
  // “svijet” (matematički prostor) koji prikazuješ
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
};

function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

export default function ClickLineFit({
  width = 720,
  height = 460,
  xMin = 0,
  xMax = 10,
  yMin = 0,
  yMax = 10,
}: Props) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [points, setPoints] = useState<Point[]>([]);

  // Least Squares kroz ishodište: m = sum(xy) / sum(x^2)
  const { m, sumXX, sumXY } = useMemo(() => {
    let sXX = 0;
    let sXY = 0;
    for (const p of points) {
      sXX += p.x * p.x;
      sXY += p.x * p.y;
    }
    const slope = sXX > 0 ? sXY / sXX : 0;
    return { m: slope, sumXX: sXX, sumXY: sXY };
  }, [points]);

  // Layout
  const pad = 40;
  const plotW = width - pad * 2;
  const plotH = height - pad * 2;

  const xToPx = (x: number) => pad + ((x - xMin) / (xMax - xMin)) * plotW;
  const yToPx = (y: number) => pad + (1 - (y - yMin) / (yMax - yMin)) * plotH;

  const pxToX = (px: number) => xMin + ((px - pad) / plotW) * (xMax - xMin);
  const pxToY = (py: number) => yMin + (1 - (py - pad) / plotH) * (yMax - yMin);

  function onClick(e: React.MouseEvent<SVGSVGElement>) {
    const svg = svgRef.current;
    if (!svg) return;

    const rect = svg.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    // Ako klikneš van “plot area”, ignoriši
    if (px < pad || px > pad + plotW || py < pad || py > pad + plotH) return;

    const x = clamp(pxToX(px), xMin, xMax);
    const y = clamp(pxToY(py), yMin, yMax);

    setPoints((prev) => [...prev, { x, y }]);
  }

  function undo() {
    setPoints((prev) => prev.slice(0, -1));
  }

  function reset() {
    setPoints([]);
  }

  // Prava y = m x (kroz 0,0), nacrtaj segment unutar boxa:
  const lineSegment = useMemo(() => {
    if (points.length === 0) return null;

    // Kandidati presjeka sa granicama: x=xMin/xMax, y=yMin/yMax
    const candidates: Point[] = [];

    // x = xMin, x = xMax
    for (const x of [xMin, xMax]) {
      const y = m * x;
      if (y >= yMin && y <= yMax) candidates.push({ x, y });
    }
    // y = yMin, y = yMax (ako m != 0)
    if (Math.abs(m) > 1e-12) {
      for (const y of [yMin, yMax]) {
        const x = y / m;
        if (x >= xMin && x <= xMax) candidates.push({ x, y });
      }
    }

    // Ako nema validna 2 presjeka (npr. sve van), fallback: od (0,0) do (xMax, m*xMax) clamped
    if (candidates.length < 2) {
      const p1 = { x: xMin, y: clamp(m * xMin, yMin, yMax) };
      const p2 = { x: xMax, y: clamp(m * xMax, yMin, yMax) };
      return { p1, p2 };
    }

    // Uzmi dvije najudaljenije tačke (da dobiješ puni segment kroz box)
    let bestA = candidates[0];
    let bestB = candidates[1];
    let bestD = -1;

    for (let i = 0; i < candidates.length; i++) {
      for (let j = i + 1; j < candidates.length; j++) {
        const a = candidates[i];
        const b = candidates[j];
        const d = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
        if (d > bestD) {
          bestD = d;
          bestA = a;
          bestB = b;
        }
      }
    }

    return { p1: bestA, p2: bestB };
  }, [points.length, m, xMin, xMax, yMin, yMax]);

  const ticks = 10; // samo za mrežu (možeš mijenjati)
  const gridLinesX = Array.from(
    { length: ticks + 1 },
    (_, i) => xMin + (i / ticks) * (xMax - xMin),
  );
  const gridLinesY = Array.from(
    { length: ticks + 1 },
    (_, i) => yMin + (i / ticks) * (yMax - yMin),
  );

  return (
    <div
      className="page clicklinefit-page"
      style={{ padding: 18, fontFamily: "system-ui, Segoe UI, Roboto, Arial" }}
    >
      <h2 style={{ margin: 0 }}>
        Linearna Regresija (Least Squares kroz ishodište)
      </h2>
      <p style={{ marginTop: 6, color: "#4b5563", marginBottom: 14 }}>
        Klikni na grafikon da dodaš tačke. Prava y = mx prolazi kroz (0,0).
      </p>

      <div
        style={{
          display: "flex",
          gap: 10,
          alignItems: "center",
          marginBottom: 10,
          flexWrap: "wrap",
        }}
      >
        <span style={{ opacity: 0.7 }}>Tačke: {points.length}</span>
        <span style={{ opacity: 0.7 }}>
          Nagib m: {points.length ? m.toFixed(4) : "—"}
        </span>
        <button
          onClick={undo}
          disabled={points.length === 0}
          style={btn(points.length === 0)}
        >
          Undo
        </button>
        <button
          onClick={reset}
          disabled={points.length === 0}
          style={btn(points.length === 0)}
        >
          Reset
        </button>
      </div>

      <div
        style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 10 }}
      >
        <Pill label="sumXX (Σx²)" value={sumXX.toFixed(4)} />
        <Pill label="sumXY (Σxy)" value={sumXY.toFixed(4)} />
        <Pill
          label="m = Σxy / Σx²"
          value={points.length ? m.toFixed(4) : "—"}
        />
      </div>

      {/* Main content: Graph and Theory side by side */}
      <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
        {/* Graph */}
        <div style={{ flexShrink: 0 }}>
          <svg
            ref={svgRef}
            width={width}
            height={height}
            onClick={onClick}
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: 16,
              background: "white",
              cursor: "crosshair",
              userSelect: "none",
            }}
          >
            {/* Grid */}
            {gridLinesX.map((x, idx) => (
              <line
                key={`gx-${idx}`}
                x1={xToPx(x)}
                x2={xToPx(x)}
                y1={pad}
                y2={pad + plotH}
                stroke="#e5e7eb"
                strokeDasharray="3 3"
              />
            ))}
            {gridLinesY.map((y, idx) => (
              <line
                key={`gy-${idx}`}
                x1={pad}
                x2={pad + plotW}
                y1={yToPx(y)}
                y2={yToPx(y)}
                stroke="#e5e7eb"
                strokeDasharray="3 3"
              />
            ))}

            {/* Axes */}
            <rect
              x={pad}
              y={pad}
              width={plotW}
              height={plotH}
              fill="none"
              stroke="#111827"
              strokeWidth={1}
            />

            {/* Labels (min/max) */}
            <text x={pad} y={height - 10} fontSize={12} fill="#6b7280">
              x: {xMin} .. {xMax}
            </text>
            <text x={10} y={pad - 10} fontSize={12} fill="#6b7280">
              y: {yMin} .. {yMax}
            </text>

            {/* Origin marker if visible */}
            {xMin <= 0 && xMax >= 0 && yMin <= 0 && yMax >= 0 && (
              <>
                <circle cx={xToPx(0)} cy={yToPx(0)} r={4} fill="#111827" />
                <text
                  x={xToPx(0) + 6}
                  y={yToPx(0) - 6}
                  fontSize={12}
                  fill="#111827"
                >
                  (0,0)
                </text>
              </>
            )}

            {/* Fitted line */}
            {lineSegment && (
              <line
                x1={xToPx(lineSegment.p1.x)}
                y1={yToPx(lineSegment.p1.y)}
                x2={xToPx(lineSegment.p2.x)}
                y2={yToPx(lineSegment.p2.y)}
                stroke="#111827"
                strokeWidth={2}
              />
            )}

            {/* Points */}
            {points.map((p, i) => (
              <g key={i}>
                <circle cx={xToPx(p.x)} cy={yToPx(p.y)} r={5} fill="#111827" />
                <text
                  x={xToPx(p.x) + 8}
                  y={yToPx(p.y) - 8}
                  fontSize={12}
                  fill="#111827"
                >
                  {i + 1}
                </text>
              </g>
            ))}
          </svg>

          <div style={{ marginTop: 10, color: "#6b7280", fontSize: 13 }}>
            Klikni unutar grafa da dodaš tačku. Prava je uvijek <b>y = m x</b> i
            m se računa kao <b>Σxy / Σx²</b>.
          </div>
        </div>

        {/* Theory Panel - Always visible on the right */}
        <div
          style={{
            flex: 1,
            padding: 20,
            background: "#f0f9ff",
            borderRadius: 12,
            border: "2px solid #3b82f6",
          }}
        >
          <h3
            style={{
              marginTop: 0,
              color: "#1e40af",
              fontSize: 18,
              display: "flex",
              gap: 8,
              alignItems: "center",
            }}
          >
            <BookIcon /> <span>Teorija: Linearna Regresija</span>
          </h3>

          <div style={{ marginBottom: 16 }}>
            <h4 style={{ color: "#1e40af", marginBottom: 8, fontSize: 15 }}>
              Šta je linearna regresija?
            </h4>
            <p style={{ margin: 0, lineHeight: 1.6, fontSize: 14 }}>
              Linearna regresija je metoda za nalaženje{" "}
              <strong>najbolje prave linije</strong> koja prolazi kroz skup
              tačaka. U ovom slučaju, prava mora proći kroz ishodište (0,0), pa
              ima oblik <strong>y = mx</strong> gdje je m nagib (slope).
            </p>
          </div>

          <div style={{ marginBottom: 16 }}>
            <h4 style={{ color: "#1e40af", marginBottom: 8, fontSize: 15 }}>
              Metoda najmanjih kvadrata (Least Squares)
            </h4>
            <p
              style={{
                margin: 0,
                lineHeight: 1.6,
                fontSize: 14,
                marginBottom: 8,
              }}
            >
              Cilj je minimizirati{" "}
              <strong>sumu kvadrata vertikalnih odstojanja</strong> između
              tačaka i prave. Greška za jednu tačku (xᵢ, yᵢ) je: eᵢ = yᵢ - mxᵢ
            </p>
            <p style={{ margin: 0, lineHeight: 1.6, fontSize: 14 }}>
              Ukupna greška (suma kvadrata): <strong>S = Σ(yᵢ - mxᵢ)²</strong>
            </p>
          </div>

          <div style={{ marginBottom: 16 }}>
            <h4 style={{ color: "#1e40af", marginBottom: 8, fontSize: 15 }}>
              Formula za nagib m
            </h4>
            <div
              style={{
                background: "#dbeafe",
                padding: 12,
                borderRadius: 8,
                marginBottom: 8,
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontWeight: 600,
                  fontSize: 16,
                  textAlign: "center",
                }}
              >
                m = Σ(xᵢyᵢ) / Σ(xᵢ²)
              </p>
            </div>
            <p style={{ margin: 0, lineHeight: 1.6, fontSize: 14 }}>Gdje je:</p>
            <ul
              style={{
                marginTop: 6,
                marginBottom: 0,
                lineHeight: 1.6,
                fontSize: 14,
              }}
            >
              <li>
                <strong>Σ(xᵢyᵢ)</strong> = suma proizvoda x i y koordinata svake
                tačke
              </li>
              <li>
                <strong>Σ(xᵢ²)</strong> = suma kvadrata x koordinata svake tačke
              </li>
            </ul>
          </div>

          <div style={{ marginBottom: 16 }}>
            <h4 style={{ color: "#1e40af", marginBottom: 8, fontSize: 15 }}>
              Statistički pokazatelji:
            </h4>
            <div
              style={{
                display: "grid",
                gap: 10,
                fontSize: 14,
                lineHeight: 1.6,
              }}
            >
              <div>
                <strong>sumXX (Σx²):</strong> Suma kvadrata x koordinata. Mjeri
                raspršenost x vrijednosti.
              </div>
              <div>
                <strong>sumXY (Σxy):</strong> Suma proizvoda x i y koordinata.
                Mjeri kovarijaciju između x i y.
              </div>
              <div>
                <strong>m (Nagib):</strong> Nagib prave. Pokazuje za koliko se y
                mijenja kada se x poveća za 1. Ako je m = 0, prava je
                horizontalna. Ako je m &gt; 0, raste; m &lt; 0, opada.
              </div>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <h4 style={{ color: "#1e40af", marginBottom: 8, fontSize: 15 }}>
              Kako se koristi minimizacija?
            </h4>
            <p style={{ margin: 0, lineHeight: 1.6, fontSize: 14 }}>
              Da pronađemo najbolji m, deriviramo S po m i izjednačimo sa 0:
            </p>
            <p style={{ margin: "8px 0", lineHeight: 1.6, fontSize: 14 }}>
              <strong>dS/dm = -2Σ(xᵢ(yᵢ - mxᵢ)) = 0</strong>
            </p>
            <p style={{ margin: 0, lineHeight: 1.6, fontSize: 14 }}>
              Rješavajući za m dobijamo formulu:{" "}
              <strong>m = Σ(xᵢyᵢ) / Σ(xᵢ²)</strong>
            </p>
          </div>

          <div
            style={{
              padding: 12,
              background: "#dbeafe",
              borderRadius: 8,
              fontSize: 13,
              lineHeight: 1.5,
            }}
          >
            <strong
              style={{ display: "inline-flex", gap: 8, alignItems: "center" }}
            >
              <LightbulbIcon /> Probaj:
            </strong>{" "}
            Dodaj tačke i gledaj kako se m mijenja. Tačke bliže liniji y=mx će
            imati m sličan omjeru y/x. Udaljenije tačke utiču manje zbog
            minimizacije kvadrata odstojanja.
          </div>
        </div>
      </div>
    </div>
  );
}

function Pill({ label, value }: { label: string; value: string }) {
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
      }}
    >
      <span style={{ color: "#6b7280" }}>{label}:</span>
      <strong>{value}</strong>
    </div>
  );
}

function btn(disabled: boolean): React.CSSProperties {
  return {
    padding: "8px 10px",
    borderRadius: 12,
    border: "1px solid #e5e7eb",
    background: disabled ? "#f9fafb" : "#111827",
    color: disabled ? "#9ca3af" : "white",
    cursor: disabled ? "not-allowed" : "pointer",
    fontWeight: 600,
  };
}
