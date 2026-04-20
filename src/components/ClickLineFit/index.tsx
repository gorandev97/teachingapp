import { useMemo, useRef, useState } from "react";
import type { Props, Point } from "./types";
import { clamp, calculateSlope, calculateLineSegment } from "./utils";
import { Pill } from "./Pill";
import { TheoryPanel } from "./TheoryPanel";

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
  const [inputX, setInputX] = useState("");
  const [inputY, setInputY] = useState("");
  const [selectedPointIndex, setSelectedPointIndex] = useState<number | null>(
    null,
  );

  const { m, sumXX, sumXY } = useMemo(() => calculateSlope(points), [points]);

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

    // Convert mouse event client coordinates to SVG coordinate system.
    // When the SVG is responsive (viewBox + width:100%), clientX/clientY no
    // longer match the SVG's internal coordinate units. Use SVGPoint and
    // getScreenCTM() to map to the SVG coordinate space. Fallback to the old
    // getBoundingClientRect() method if APIs are unavailable.
    let svgX: number | null = null;
    let svgY: number | null = null;
    try {
      // createSVGPoint is supported in modern browsers
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const screenCTM = svg.getScreenCTM();
      if (screenCTM) {
        const inv = screenCTM.inverse();
        const svgP = pt.matrixTransform(inv);
        svgX = svgP.x;
        svgY = svgP.y;
      }
    } catch (err) {
      // ignore and fallback below
    }

    if (svgX === null || svgY === null) {
      const rect = svg.getBoundingClientRect();
      svgX = e.clientX - rect.left;
      svgY = e.clientY - rect.top;
    }

    const px = svgX;
    const py = svgY;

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

  const lineSegment = useMemo(
    () => calculateLineSegment(points, m, xMin, xMax, yMin, yMax),
    [points, m, xMin, xMax, yMin, yMax],
  );

  function addPointManually() {
    const x = parseFloat(inputX);
    const y = parseFloat(inputY);

    if (isNaN(x) || isNaN(y)) return;
    if (x < xMin || x > xMax || y < yMin || y > yMax) return;

    setPoints((prev) => [...prev, { x, y }]);
    setInputX("");
    setInputY("");
  }

  function removePoint(index: number) {
    setPoints((prev) => prev.filter((_, i) => i !== index));
    setSelectedPointIndex(null);
  }

  const ticks = 10;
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

      {/* Manual Point Input */}
      <div
        style={{
          display: "flex",
          gap: 10,
          alignItems: "center",
          marginBottom: 10,
          flexWrap: "wrap",
          padding: "12px 14px",
          background: "white",
          border: "1px solid #e5e7eb",
          borderRadius: 12,
        }}
      >
        <span style={{ fontWeight: 600, color: "#374151" }}>
          Dodaj tačku ručno:
        </span>
        <input
          type="number"
          placeholder="x"
          value={inputX}
          onChange={(e) => setInputX(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addPointManually()}
          style={{
            width: 80,
            padding: "6px 10px",
            border: "1px solid #d1d5db",
            borderRadius: 8,
            fontSize: 14,
          }}
        />
        <input
          type="number"
          placeholder="y"
          value={inputY}
          onChange={(e) => setInputY(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addPointManually()}
          style={{
            width: 80,
            padding: "6px 10px",
            border: "1px solid #d1d5db",
            borderRadius: 8,
            fontSize: 14,
          }}
        />
        <button
          onClick={addPointManually}
          disabled={!inputX || !inputY}
          style={{
            padding: "6px 16px",
            background: !inputX || !inputY ? "#d1d5db" : "#10b981",
            color: "white",
            border: "none",
            borderRadius: 8,
            fontWeight: 600,
            cursor: !inputX || !inputY ? "not-allowed" : "pointer",
            fontSize: 14,
          }}
        >
          + Dodaj
        </button>
      </div>

      {/* Points List */}
      {points.length > 0 && (
        <div
          style={{
            marginBottom: 10,
            padding: "12px 14px",
            background: "white",
            border: "1px solid #e5e7eb",
            borderRadius: 12,
          }}
        >
          <div style={{ fontWeight: 600, marginBottom: 8, color: "#374151" }}>
            Tačke ({points.length}):
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {points.map((p, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "4px 8px",
                  background: selectedPointIndex === i ? "#dbeafe" : "#f3f4f6",
                  border:
                    selectedPointIndex === i
                      ? "2px solid #3b82f6"
                      : "1px solid #e5e7eb",
                  borderRadius: 8,
                  fontSize: 13,
                  cursor: "pointer",
                }}
                onClick={() => setSelectedPointIndex(i)}
              >
                <span>
                  {i + 1}: ({p.x.toFixed(2)}, {p.y.toFixed(2)})
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removePoint(i);
                  }}
                  style={{
                    background: "#ef4444",
                    color: "white",
                    border: "none",
                    borderRadius: 4,
                    padding: "2px 6px",
                    fontSize: 12,
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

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

      <div className="clicklinefit-row" style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
        <div className="clicklinefit-chart" style={{ flexShrink: 0, maxWidth: width, width: "100%" }}>
          <svg
            ref={svgRef}
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="xMinYMin meet"
            onClick={onClick}
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: 16,
              background: "white",
              cursor: "crosshair",
              userSelect: "none",
              width: "100%",
              height: "auto",
              display: "block",
            }}
          >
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

            <rect
              x={pad}
              y={pad}
              width={plotW}
              height={plotH}
              fill="none"
              stroke="#111827"
              strokeWidth={1}
            />

            <text x={pad} y={height - 10} fontSize={12} fill="#6b7280">
              x: {xMin} .. {xMax}
            </text>
            <text x={10} y={pad - 10} fontSize={12} fill="#6b7280">
              y: {yMin} .. {yMax}
            </text>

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

            {points.map((p, i) => (
              <g
                key={i}
                style={{ cursor: "pointer" }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedPointIndex(i);
                }}
              >
                <circle
                  cx={xToPx(p.x)}
                  cy={yToPx(p.y)}
                  r={selectedPointIndex === i ? 7 : 5}
                  fill={selectedPointIndex === i ? "#3b82f6" : "#111827"}
                  stroke={selectedPointIndex === i ? "#1e40af" : "none"}
                  strokeWidth={2}
                />
                <text
                  x={xToPx(p.x) + 8}
                  y={yToPx(p.y) - 8}
                  fontSize={12}
                  fill="#111827"
                  fontWeight={selectedPointIndex === i ? 600 : 400}
                >
                  {i + 1}
                </text>
              </g>
            ))}
          </svg>

          <div style={{ marginTop: 10, color: "#6b7280", fontSize: 13 }}>
            <strong>Kako koristiti:</strong> Klikni unutar grafa ili unesi x, y
            vrijednosti da dodaš tačku. Prava je uvijek <b>y = m x</b> i m se
            računa kao <b>Σxy / Σx²</b>. Klikni na tačku da je selektuješ, pa
            klikni × da je obrišeš.
          </div>
        </div>

        <TheoryPanel />
      </div>
    </div>
  );
}
