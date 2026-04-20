import { useMemo, useState } from "react";
import { BookIcon } from "../icons";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

const SIDES = 6;

export default function LLNRunningMeanPage() {
  const [kDice, setKDice] = useState<number>(5);
  const [nThrows, setNThrows] = useState<number>(500);

  const data = useMemo(() => {
    function randInt(min: number, max: number) {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    function rollDiceSum(k: number, sides = SIDES) {
      let s = 0;
      for (let i = 0; i < k; i++) s += randInt(1, sides);
      return s;
    }

    const k = Math.max(1, Math.floor(kDice));
    const n = Math.max(10, Math.floor(nThrows));

    const mu = k * 3.5;

    const points: Array<{
      t: number;
      runningMean: number;
      absError: number;
    }> = [];

    let sum = 0;
    for (let i = 1; i <= n; i++) {
      sum += rollDiceSum(k);
      const runningMean = sum / i;
      points.push({
        t: i,
        runningMean,
        absError: Math.abs(runningMean - mu),
      });
    }

    const last = points[points.length - 1];
    const lastMean = last?.runningMean ?? 0;
    const lastAbsError = last?.absError ?? 0;

    // mali “downsample” da chart ne bude težak ako n postane velik
    // (nije hardkodirano u smislu rezultata; samo UI optimizacija)
    const maxPoints = 1200;
    const stride =
      points.length > maxPoints ? Math.ceil(points.length / maxPoints) : 1;
    const displayPoints =
      stride === 1
        ? points
        : points.filter(
            (_, idx) => idx % stride === 0 || idx === points.length - 1,
          );

    return { mu, points: displayPoints, n, k, lastMean, lastAbsError };
  }, [kDice, nThrows]);

  const Pill = ({
    label,
    value,
  }: {
    label: string;
    value: string | number;
  }) => (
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

  return (
    <div
      className="page lln-page"
      style={{ padding: 18, fontFamily: "system-ui, Segoe UI, Roboto, Arial" }}
    >
      <h2 style={{ margin: 0 }}>
        LLN — Zakon velikih brojeva (konvergencija prosjeka)
      </h2>
      <p style={{ marginTop: 6, color: "#4b5563", lineHeight: 1.6 }}>
        LLN kaže da kako broj ponavljanja raste (<strong>n → ∞</strong>),
        empirijska sredina <strong>x̄</strong> konvergira ka teorijskoj
        očekivanoj vrijednosti <strong>μ</strong>. Ovdje crtamo{" "}
        <strong>running mean</strong>: prosjek nakon svakog bacanja.
      </p>

      {/* Kontrole */}
      <div
        style={{
          display: "flex",
          gap: 12,
          flexWrap: "wrap",
          alignItems: "center",
          padding: "12px 14px",
          border: "1px solid #e5e7eb",
          borderRadius: 12,
          background: "white",
          marginTop: 10,
        }}
      >
        <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontWeight: 700, color: "#374151" }}>k (kocki):</span>
          <input
            type="number"
            min={1}
            step={1}
            value={kDice}
            onChange={(e) => setKDice(Math.max(1, Number(e.target.value)))}
            style={{
              width: 90,
              padding: "8px 10px",
              border: "1px solid #e5e7eb",
              borderRadius: 10,
            }}
          />
        </label>

        <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontWeight: 700, color: "#374151" }}>
            n (bacanja):
          </span>
          <input
            type="number"
            min={10}
            step={10}
            value={nThrows}
            onChange={(e) => setNThrows(Math.max(10, Number(e.target.value)))}
            style={{
              width: 120,
              padding: "8px 10px",
              border: "1px solid #e5e7eb",
              borderRadius: 10,
            }}
          />
        </label>

        <span style={{ color: "#6b7280" }}>
          Savjet: probaj n=50, 200, 1000+ i vidi “smirivanje” krive.
        </span>
      </div>

      {/* Pills */}
      <div
        style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}
      >
        <Pill label="Teorijski μ" value={data.mu.toFixed(4)} />
        <Pill label="Zadnji x̄" value={data.lastMean.toFixed(4)} />
        <Pill label="|x̄ − μ|" value={data.lastAbsError.toFixed(4)} />
        <Pill label="k" value={data.k} />
        <Pill label="n" value={data.n} />
      </div>

      {/* Chart */}
      <div
        style={{
          marginTop: 14,
          border: "1px solid #e5e7eb",
          borderRadius: 16,
          padding: 14,
          background: "white",
        }}
      >
        <div style={{ fontWeight: 800, marginBottom: 10 }}>
          Running mean (x̄) kroz vrijeme + teorijska linija μ
        </div>

        <div className="lln-chart" style={{ height: 380 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.points} margin={{ left: 8, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="t" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(
                  val: number | string | undefined,
                  name?: string,
                ) => {
                  if (name === "runningMean")
                    return [Number(val).toFixed(5), "x̄"];
                  if (name === "absError")
                    return [Number(val).toFixed(5), "|x̄−μ|"];
                  return [val, name];
                }}
                labelFormatter={(t) => `Bacanje: ${t}`}
              />

              {/* μ linija */}
              <ReferenceLine
                y={data.mu}
                stroke="#111827"
                strokeDasharray="6 4"
                label={{
                  value: `μ = ${data.mu.toFixed(2)}`,
                  position: "insideTopRight",
                }}
              />

              <Line
                type="monotone"
                dataKey="runningMean"
                name="runningMean"
                dot={false}
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="absError"
                name="absError"
                dot={false}
                strokeDasharray="4 4"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div
          style={{
            marginTop: 10,
            fontSize: 14,
            color: "#374151",
            lineHeight: 1.7,
          }}
        >
          <strong>Šta posmatraš:</strong>
          <ul style={{ marginTop: 6, marginBottom: 0 }}>
            <li>
              Na početku (malo bacanja) x̄ oscilira mnogo — slučajnost dominira.
            </li>
            <li>Kako n raste, x̄ se stabilizuje i približava μ — to je LLN.</li>
            <li>
              Kriva <strong>|x̄−μ|</strong> tipično opada kako se uzorak povećava
              (nije strogo monotona, ali trend opada).
            </li>
          </ul>
        </div>
      </div>

      {/* Teorija + formule */}
      <div
        style={{
          marginTop: 14,
          padding: 16,
          background: "#f0f9ff",
          borderRadius: 12,
          border: "2px solid #3b82f6",
        }}
      >
        <h3
          style={{
            marginTop: 0,
            color: "#1e40af",
            display: "flex",
            gap: 8,
            alignItems: "center",
          }}
        >
          <BookIcon /> <span>LLN (iz gradiva)</span>
        </h3>

        <p style={{ margin: 0, lineHeight: 1.75 }}>
          Ako su <strong>X₁, X₂, …</strong> nezavisne i jednako raspodijeljene
          slučajne varijable sa očekivanjem <strong>E[X]=μ</strong>, tada{" "}
          <strong>empirijska sredina</strong>:
        </p>

        <div style={{ fontFamily: "monospace", marginTop: 8 }}>
          x̄ₙ = (X₁ + … + Xₙ) / n
        </div>

        <p style={{ marginTop: 10, lineHeight: 1.75 }}>
          po Zakonu velikih brojeva konvergira ka μ kada <strong>n</strong>{" "}
          raste. U ovom primjeru, Xᵢ je suma <strong>k</strong> bacanja kocke,
          pa je teorijsko očekivanje:
        </p>

        <div style={{ fontFamily: "monospace", marginTop: 8 }}>μ = k · 3.5</div>

        <p style={{ marginTop: 10, lineHeight: 1.75 }}>
          Zbog toga je LLN odličan “most” između simulacije i teorije: što više
          bacanja uradiš, to se prosjek stabilnije drži oko teorijske
          vrijednosti.
        </p>
      </div>
    </div>
  );
}
