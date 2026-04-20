import { useMemo, useState } from "react";
import { BookIcon } from "../icons";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

const SIDES = 6;

export default function CLTMeansPage() {
  const [kDice, setKDice] = useState<number>(5); // k (broj kocki u sumi)
  const [sampleSize, setSampleSize] = useState<number>(30); // m (veličina uzorka)
  const [numSamples, setNumSamples] = useState<number>(1000); // R (broj uzoraka)

  function sampleStats(values: number[]) {
    const n = values.length;
    if (!n)
      return { n: 0, mean: 0, variance: 0, sd: 0, se: 0, ciLow: 0, ciHigh: 0 };

    let sum = 0;
    for (const v of values) sum += v;
    const mean = sum / n;

    let ss = 0;
    for (const v of values) ss += (v - mean) * (v - mean);

    const variance = n > 1 ? ss / (n - 1) : 0; // sample variance
    const sd = Math.sqrt(variance);
    const se = sd / Math.sqrt(n);
    const ciLow = mean - 1.96 * se;
    const ciHigh = mean + 1.96 * se;

    return { n, mean, variance, sd, se, ciLow, ciHigh };
  }

  const clt = useMemo(() => {
    function randInt(min: number, max: number) {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    function rollDiceSum(k: number, sides = SIDES) {
      let s = 0;
      for (let i = 0; i < k; i++) s += randInt(1, sides);
      return s;
    }

    function buildHistogramContinuous(values: number[], binCount: number) {
      if (!values.length) return [];
      const min = Math.min(...values);
      const max = Math.max(...values);

      if (min === max) {
        return [
          {
            label: `[${min.toFixed(4)}, ${max.toFixed(4)}]`,
            count: values.length,
            mid: min,
          },
        ];
      }

      const k = Math.max(1, Math.floor(binCount));
      const width = (max - min) / k;

      const bins = Array.from({ length: k }, (_, i) => ({
        from: min + i * width,
        to: min + (i + 1) * width,
        count: 0,
        mid: min + (i + 0.5) * width,
      }));

      for (const v of values) {
        const idx = Math.min(Math.floor((v - min) / width), k - 1);
        bins[idx].count++;
      }

      return bins.map((b, i) => ({
        label:
          i === bins.length - 1
            ? `[${b.from.toFixed(4)}, ${b.to.toFixed(4)}]`
            : `[${b.from.toFixed(4)}, ${b.to.toFixed(4)})`,
        count: b.count,
        mid: b.mid,
      }));
    }

    const k = Math.max(1, Math.floor(kDice));
    const m = Math.max(1, Math.floor(sampleSize));
    const R = Math.max(50, Math.floor(numSamples));

    // Teorija za SUMU k kockica
    const muSum = k * 3.5;
    const sigmaSum = Math.sqrt(k * (35 / 12)); // Var(1..6)=35/12

    // CLT meta: raspodjela X̄ (prosjek m nezavisnih suma)
    const muBar = muSum;
    const sigmaBar_theory = sigmaSum / Math.sqrt(m); // SD raspodjele srednjih vrijednosti
    const se_theory = sigmaBar_theory; // ovdje je SE zapravo SD(X̄)

    // Simulacija: R puta uzmi m suma -> izračunaj prosjek
    const means: number[] = [];
    for (let r = 0; r < R; r++) {
      let s = 0;
      for (let i = 0; i < m; i++) s += rollDiceSum(k);
      means.push(s / m);
    }

    const stats = sampleStats(means);

    const binCount = Math.max(5, Math.round(Math.sqrt(R)));
    const hist = buildHistogramContinuous(means, binCount);

    return {
      k,
      m,
      R,
      muSum,
      sigmaSum,
      muBar,
      sigmaBar_theory,
      se_theory,
      means,
      stats,
      hist,
      binCount,
    };
  }, [kDice, sampleSize, numSamples]);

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
      className="page clt-page"
      style={{ padding: 18, fontFamily: "system-ui, Segoe UI, Roboto, Arial" }}
    >
      <h2 style={{ margin: 0 }}>
        CLT — raspodjela srednjih vrijednosti (sampling distribution)
      </h2>
      <p style={{ marginTop: 6, color: "#4b5563", lineHeight: 1.6 }}>
        Ovdje ne crtamo raspodjelu suma direktno, nego raspodjelu{" "}
        <strong>srednjih vrijednosti</strong> (x̄). Uzimamo <strong>R</strong>{" "}
        uzoraka, svaki uzorak ima <strong>m</strong> bacanja (svako bacanje je
        suma
        <strong> k</strong> kockica), računamo prosjek x̄ i nacrtamo histogram
        tih prosjeka. Po CLT, za dovoljno velik m, raspodjela x̄ teži normalnoj.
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
            m (vel. uzorka):
          </span>
          <input
            type="number"
            min={1}
            step={1}
            value={sampleSize}
            onChange={(e) => setSampleSize(Math.max(1, Number(e.target.value)))}
            style={{
              width: 120,
              padding: "8px 10px",
              border: "1px solid #e5e7eb",
              borderRadius: 10,
            }}
          />
        </label>

        <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontWeight: 700, color: "#374151" }}>
            R (broj uzoraka):
          </span>
          <input
            type="number"
            min={50}
            step={50}
            value={numSamples}
            onChange={(e) =>
              setNumSamples(Math.max(50, Number(e.target.value)))
            }
            style={{
              width: 140,
              padding: "8px 10px",
              border: "1px solid #e5e7eb",
              borderRadius: 10,
            }}
          />
        </label>

        <span style={{ color: "#6b7280" }}>
          Binovi ≈ √R = <strong>{clt.binCount}</strong>
        </span>
      </div>

      {/* Pills */}
      <div
        style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}
      >
        <Pill label="Teorijski μ (suma)" value={clt.muSum.toFixed(4)} />
        <Pill label="Teorijska SD σ (suma)" value={clt.sigmaSum.toFixed(4)} />
        <Pill
          label="Teorijska SD(X̄)=σ/√m"
          value={clt.sigmaBar_theory.toFixed(6)}
        />
        <Pill label="Empirijski mean(X̄)" value={clt.stats.mean.toFixed(6)} />
        <Pill label="Empirijski SD(X̄)" value={clt.stats.sd.toFixed(6)} />
        <Pill
          label="95% CI za mean(X̄)"
          value={`[${clt.stats.ciLow.toFixed(6)}, ${clt.stats.ciHigh.toFixed(
            6,
          )}]`}
        />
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
          Histogram srednjih vrijednosti (x̄) — CLT
        </div>

        <div className="clt-chart" style={{ height: 360 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={clt.hist} margin={{ left: 8, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                interval="preserveStartEnd"
                angle={-25}
                textAnchor="end"
                height={70}
              />
              <YAxis />
              <Tooltip />
              <ReferenceLine
                x={undefined}
                y={undefined}
                // Recharts ReferenceLine za vertical je tricky na kateg. osi,
                // zato koristimo horizontalni indikator preko tooltip/pills.
              />
              <Bar dataKey="count" name="Broj prosjeka u binu" />
            </BarChart>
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
          <strong>Kako da vidiš CLT na djelu:</strong>
          <ul style={{ marginTop: 6, marginBottom: 0 }}>
            <li>
              Povećaj <strong>m</strong> (npr. 5 → 30 → 100): histogram x̄
              postaje uži i “normalniji”.
            </li>
            <li>
              Povećaj <strong>R</strong>: histogram postaje “glatkiji” (više
              tačaka u raspodjeli).
            </li>
            <li>
              Uporedi <strong>teorijsku SD(X̄)=σ/√m</strong> i{" "}
              <strong>empirijsku SD(X̄)</strong> — treba da konvergiraju.
            </li>
          </ul>
        </div>
      </div>

      {/* Teorija (kratko + formule) */}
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
          <BookIcon /> <span>CLT + SE (iz gradiva)</span>
        </h3>

        <p style={{ margin: 0, lineHeight: 1.75 }}>
          Neka je <strong>X</strong> suma k kockica. Onda je očekivanje{" "}
          <strong>μ = E[X] = k·3.5</strong>, a varijansa{" "}
          <strong>Var(X) = k·Var(U)</strong>, gdje je{" "}
          <strong>U ~ Unif&#123;1,...,6&#125;</strong> i{" "}
          <strong>Var(U)=35/12</strong>. Zato je teorijska SD:
        </p>

        <div style={{ fontFamily: "monospace", marginTop: 8 }}>
          σ = √(k · 35/12)
        </div>

        <p style={{ marginTop: 10, lineHeight: 1.75 }}>
          Ako uzmemo uzorak veličine m i računamo srednju vrijednost{" "}
          <strong>x̄ = (X₁ + … + X_m)/m</strong>, tada (za dovoljno velik m) CLT
          kaže da je raspodjela x̄ približno normalna sa sredinom μ i standardnom
          devijacijom:
        </p>

        <div style={{ fontFamily: "monospace", marginTop: 8 }}>
          SD(x̄) = σ / √m
        </div>

        <p style={{ marginTop: 10, lineHeight: 1.75 }}>
          Ovo <strong>SD(x̄)</strong> je upravo{" "}
          <strong>standardna greška</strong> procjene prosjeka (SE): veći m →
          manji SE → pouzdaniji prosjek. Zato 95% interval povjerenja za prosjek
          (za veća m) često pišemo:
        </p>

        <div style={{ fontFamily: "monospace", marginTop: 8 }}>
          95% CI ≈ x̄ ± 1.96 · SE
        </div>
      </div>
    </div>
  );
}
