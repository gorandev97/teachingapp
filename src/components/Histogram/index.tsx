import React, { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  simulateValues,
  calcStats,
  buildHistogram,
  exactDistribution,
  mergeForCompare,
} from "./utils";
import { StatPill } from "./StatPill";
import { ChartCard } from "./ChartCard";
import { HelpPanel } from "./HelpPanel";
import type { Mode } from "./types";

const fiveDiceThrowSets = [3, 20, 40, 200, 500];

function btnStyle(active: boolean): React.CSSProperties {
  return {
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid #e5e7eb",
    background: active ? "#111827" : "white",
    color: active ? "white" : "#111827",
    cursor: "pointer",
    fontWeight: 600,
  };
}

export default function DiceHistograms() {
  const [mode, setMode] = useState<Mode>("5dice");
  const [throwsForSim, setThrowsForSim] = useState<number>(200);
  const [fiveDiceCustomThrows, setFiveDiceCustomThrows] =
    useState<number>(1000);

  const [showFiveDiceTheory, setShowFiveDiceTheory] = useState<boolean>(false);
  const [showHelp, setShowHelp] = useState<boolean>(false);

  // teorija (diskretno, DP)
  const dist1 = useMemo(() => exactDistribution(1), []);
  const dist2 = useMemo(() => exactDistribution(2), []);
  const dist3 = useMemo(() => exactDistribution(3), []);
  const dist5 = useMemo(() => exactDistribution(5), []);

  // simulacije
  const sim2 = useMemo(() => {
    const sim = simulateValues(2, throwsForSim);
    const stats = calcStats(sim.values);
    return { ...sim, stats, hist: buildHistogram(sim.values) };
  }, [throwsForSim]);

  const sim3 = useMemo(() => {
    const sim = simulateValues(3, throwsForSim);
    const stats = calcStats(sim.values);
    return { ...sim, stats, hist: buildHistogram(sim.values) };
  }, [throwsForSim]);

  const fiveDiceHists = useMemo(() => {
    return fiveDiceThrowSets.map((n) => {
      const sim = simulateValues(5, n);
      const stats = calcStats(sim.values);
      return { n, ...sim, stats, hist: buildHistogram(sim.values) };
    });
  }, []);

  const fiveDiceCustomSim = useMemo(() => {
    const sim = simulateValues(5, fiveDiceCustomThrows);
    const stats = calcStats(sim.values);
    return {
      n: fiveDiceCustomThrows,
      ...sim,
      stats,
      hist: buildHistogram(sim.values),
    };
  }, [fiveDiceCustomThrows]);

  const theoreticalSd5 = Math.sqrt(5 * (35 / 12));
  const theoreticalMean5 = 5 * 3.5;

  return (
    <div
      style={{ padding: 18, fontFamily: "system-ui, Segoe UI, Roboto, Arial" }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 6,
        }}
      >
        <h2 style={{ margin: 0 }}>Histogrami bacanja kockica</h2>
        <button
          onClick={() => setShowHelp(!showHelp)}
          style={{
            padding: "8px 16px",
            borderRadius: 8,
            border: "1px solid #3b82f6",
            background: showHelp ? "#3b82f6" : "white",
            color: showHelp ? "white" : "#3b82f6",
            cursor: "pointer",
            fontWeight: 600,
            fontSize: 14,
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          {showHelp ? "✕ Zatvori pomoć" : "❓ Pomoć & Teorija"}
        </button>
      </div>
      <p style={{ marginTop: 6, color: "#4b5563" }}>
        Teorija = diskretno (po sumi, DP). Simulacija = histogram (binovi iz
        podataka). Prikaz mjera: Var, SD, CV, SE i 95% CI.
      </p>

      {showHelp && <HelpPanel />}

      <div
        style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}
      >
        <button
          onClick={() => setMode("5dice")}
          style={btnStyle(mode === "5dice")}
        >
          5 kocki
        </button>
        <button
          onClick={() => setMode("prob2and1")}
          style={btnStyle(mode === "prob2and1")}
        >
          Vjerovatnoća 2 i 1
        </button>
        <button
          onClick={() => setMode("prob3")}
          style={btnStyle(mode === "prob3")}
        >
          Vjerovatnoća 3
        </button>
        <button
          onClick={() => setMode("2dice")}
          style={btnStyle(mode === "2dice")}
        >
          2 kocke
        </button>
      </div>

      {(mode === "2dice" || mode === "prob3") && (
        <div
          style={{
            display: "flex",
            gap: 10,
            alignItems: "center",
            marginBottom: 14,
            flexWrap: "wrap",
          }}
        >
          <span style={{ color: "#374151" }}>Simulacija (opciono):</span>
          <input
            type="number"
            min={1}
            step={1}
            value={throwsForSim}
            onChange={(e) =>
              setThrowsForSim(Math.max(1, Number(e.target.value)))
            }
            style={{
              width: 120,
              padding: "8px 10px",
              border: "1px solid #e5e7eb",
              borderRadius: 10,
            }}
          />
          <span style={{ color: "#6b7280" }}>broj bacanja</span>
        </div>
      )}

      {mode === "2dice" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 14 }}>
          <ChartCard
            title="2 kocke — teorijska raspodjela (diskretno, tačno)"
            explanation="Teorijska raspodjela je dobijena tačnim brojanjem svih 36 ishoda (6×6). Suma 7 je najvjerovatnija jer ima najviše kombinacija, dok su 2 i 12 najmanje vjerovatne (samo po 1 kombinacija)."
          >
            <div style={{ height: 340 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dist2.data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="sum" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="percent" name="Vjerovatnoća (%)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title={`2 kocke — simulacija (${throwsForSim} bacanja) (histogram)`}
            explanation="Kako n raste, relativne frekvencije iz simulacije se približavaju teorijskim vjerovatnoćama (Zakon velikih brojeva). Takođe, standardna greška SE = SD/√n opada sa većim n, pa je prosjek pouzdaniji."
          >
            <div
              style={{
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
                marginBottom: 10,
              }}
            >
              <StatPill
                label="n"
                value={sim2.stats.n}
                tooltip="Veličina uzorka - broj bacanja u simulaciji"
              />
              <StatPill
                label="Srednja vrijednost"
                value={sim2.stats.mean.toFixed(2)}
                tooltip="Aritmetička sredina svih suma (prosječna suma)"
              />
              <StatPill
                label="Min"
                value={sim2.stats.min}
                tooltip="Najmanja suma dobijena u simulaciji"
              />
              <StatPill
                label="Max"
                value={sim2.stats.max}
                tooltip="Najveća suma dobijena u simulaciji"
              />
              <StatPill
                label="Varijansa"
                value={sim2.stats.variance.toFixed(2)}
                tooltip="Sample varijansa (s²) - mjera raspršenosti podataka oko srednje vrijednosti"
              />
              <StatPill
                label="SD"
                value={sim2.stats.sd.toFixed(2)}
                tooltip="Standardna devijacija (s) - korijen varijanse, mjera varijabilnosti u istim jedinicama kao podaci"
              />
              <StatPill
                label="CV"
                value={`${sim2.stats.cv.toFixed(1)}%`}
                tooltip="Koeficijent varijacije (CV = SD/mean × 100%) - relativna mjera varijabilnosti"
              />
              <StatPill
                label="SE"
                value={sim2.stats.se.toFixed(3)}
                tooltip="Standardna greška srednje vrijednosti (SE = SD/√n) - preciznost procjene srednje vrijednosti"
              />
              <StatPill
                label="95% CI"
                value={`${sim2.stats.ci95Low.toFixed(
                  2,
                )} – ${sim2.stats.ci95High.toFixed(2)}`}
                tooltip="95% interval povjerenja za srednju vrijednost - sa 95% sigurnosti, prava srednja vrijednost je u ovom intervalu"
              />
              <StatPill
                label="Broj binova"
                value={sim2.hist.length}
                tooltip="Broj intervala u kojima su grupirane vrijednosti za prikaz histograma"
              />
            </div>

            <div style={{ height: 340 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sim2.hist}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="label"
                    interval="preserveStartEnd"
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" name="Broj pojavljivanja" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      )}

      {mode === "prob3" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 14 }}>
          <ChartCard
            title="3 kocke — teorijska raspodjela (diskretno, tačno)"
            explanation="Teorijska raspodjela je izračunata DP/konvolucijom (ukupno 6³=216 ishoda). Kako sabiramo više nezavisnih uniformnih varijabli, raspodjela postaje sve više 'zvonasta'."
          >
            <div style={{ height: 340 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dist3.data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="sum" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="percent" name="Vjerovatnoća (%)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title={`3 kocke — simulacija (${throwsForSim} bacanja) (histogram)`}
            explanation="Ovo je Monte Carlo simulacija. Sa većim n histogram postaje stabilniji, a SE = SD/√n opada, što znači da je prosjek pouzdaniji. 95% CI se sužava kako n raste."
          >
            <div
              style={{
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
                marginBottom: 10,
              }}
            >
              <StatPill
                label="n"
                value={sim3.stats.n}
                tooltip="Veličina uzorka - broj bacanja u simulaciji"
              />
              <StatPill
                label="Srednja vrijednost"
                value={sim3.stats.mean.toFixed(2)}
                tooltip="Aritmetička sredina svih suma (prosječna suma)"
              />
              <StatPill
                label="Min"
                value={sim3.stats.min}
                tooltip="Najmanja suma dobijena u simulaciji"
              />
              <StatPill
                label="Max"
                value={sim3.stats.max}
                tooltip="Najveća suma dobijena u simulaciji"
              />
              <StatPill
                label="Varijansa"
                value={sim3.stats.variance.toFixed(2)}
                tooltip="Sample varijansa (s²) - mjera raspršenosti podataka oko srednje vrijednosti"
              />
              <StatPill
                label="SD"
                value={sim3.stats.sd.toFixed(2)}
                tooltip="Standardna devijacija (s) - korijen varijanse, mjera varijabilnosti u istim jedinicama kao podaci"
              />
              <StatPill
                label="CV"
                value={`${sim3.stats.cv.toFixed(1)}%`}
                tooltip="Koeficijent varijacije (CV = SD/mean × 100%) - relativna mjera varijabilnosti"
              />
              <StatPill
                label="SE"
                value={sim3.stats.se.toFixed(3)}
                tooltip="Standardna greška srednje vrijednosti (SE = SD/√n) - preciznost procjene srednje vrijednosti"
              />
              <StatPill
                label="95% CI"
                value={`${sim3.stats.ci95Low.toFixed(
                  2,
                )} – ${sim3.stats.ci95High.toFixed(2)}`}
                tooltip="95% interval povjerenja za srednju vrijednost - sa 95% sigurnosti, prava srednja vrijednost je u ovom intervalu"
              />
              <StatPill
                label="Broj binova"
                value={sim3.hist.length}
                tooltip="Broj intervala u kojima su grupirane vrijednosti za prikaz histograma"
              />
            </div>

            <div style={{ height: 340 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sim3.hist}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="label"
                    interval="preserveStartEnd"
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" name="Broj pojavljivanja" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      )}

      {mode === "prob2and1" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 14 }}>
          <ChartCard
            title="Uporedno — 1 kocka vs 2 kocke (teorijski, diskretno u %)"
            explanation="1 kocka ima uniformnu diskretnu raspodjelu. Zbir 2 kocke ima izraženu centralnu tendenciju (srednje sume su vjerovatnije od ekstremnih), što je ključna ideja sabiranja nezavisnih slučajnih varijabli."
          >
            <div style={{ height: 360 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={mergeForCompare(dist1.data, dist2.data)}
                  margin={{ left: 8, right: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="sum" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="p1" name="1 kocka (%)" />
                  <Bar dataKey="p2" name="2 kocke (%)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      )}

      {mode === "5dice" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 14 }}>
          <ChartCard
            title="Centralna granična teorema (CLT) — glavna poenta"
            explanation="Kako broj bacanja raste (n=40 → 200 → 500), histogram sume postaje sve 'zvonast' i približava se normalnoj raspodjeli — ilustracija CLT. Uz veći uzorak, procjene postaju stabilnije: SE = SD/√n opada, a 95% CI se sužava."
          >
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <StatPill
                label="Teorijski mean (5 kocki)"
                value={theoreticalMean5.toFixed(2)}
              />
              <StatPill
                label="Teorijska SD (σ)"
                value={theoreticalSd5.toFixed(3)}
              />
              <label
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "6px 10px",
                  border: "1px solid #e5e7eb",
                  borderRadius: 999,
                  fontSize: 13,
                  background: "white",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={showFiveDiceTheory}
                  onChange={(e) => setShowFiveDiceTheory(e.target.checked)}
                />
                <strong>Prikaži i teorijsku raspodjelu (DP) za 5 kocki</strong>
              </label>
            </div>
          </ChartCard>

          {showFiveDiceTheory && (
            <ChartCard
              title="5 kocki — teorijska raspodjela (diskretno, DP)"
              explanation="Teorijska raspodjela je izračunata DP/konvolucijom (bez brute-force 6⁵ nabrajanja). Prikazuje tačne vjerovatnoće po sumi."
            >
              <div style={{ height: 340 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dist5.data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="sum" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="percent" name="Vjerovatnoća (%)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          )}

          <div
            style={{
              display: "flex",
              gap: 10,
              alignItems: "center",
              flexWrap: "wrap",
              padding: "12px 16px",
              background: "#fff",
              borderRadius: 12,
              border: "1px solid #e5e7eb",
            }}
          >
            <span style={{ color: "#374151", fontWeight: 600 }}>
              Vlastiti broj bacanja:
            </span>
            <input
              type="number"
              min={1}
              step={1}
              value={fiveDiceCustomThrows}
              onChange={(e) =>
                setFiveDiceCustomThrows(Math.max(1, Number(e.target.value)))
              }
              style={{
                width: 120,
                padding: "8px 10px",
                border: "1px solid #e5e7eb",
                borderRadius: 10,
              }}
            />
            <span style={{ color: "#6b7280" }}>bacanja za 5 kockica</span>
          </div>

          <ChartCard
            title={`Histogram ${fiveDiceCustomThrows} bacanja — 5 kocki (vlastiti unos)`}
            explanation="Ovdje možeš eksperimentisati: sa većim n histogram postaje stabilniji i 'zvonastiji'. Uporedi empirijsku SD sa teorijskom SD (σ) da vidiš konvergenciju."
          >
            <div
              style={{
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
                marginBottom: 10,
              }}
            >
              <StatPill
                label="n"
                value={fiveDiceCustomSim.stats.n}
                tooltip="Veličina uzorka - broj bacanja u simulaciji"
              />
              <StatPill
                label="Srednja"
                value={fiveDiceCustomSim.stats.mean.toFixed(2)}
                tooltip="Aritmetička sredina svih suma (prosječna suma)"
              />
              <StatPill
                label="Min"
                value={fiveDiceCustomSim.stats.min}
                tooltip="Najmanja suma dobijena u simulaciji"
              />
              <StatPill
                label="Max"
                value={fiveDiceCustomSim.stats.max}
                tooltip="Najveća suma dobijena u simulaciji"
              />
              <StatPill
                label="Varijansa"
                value={fiveDiceCustomSim.stats.variance.toFixed(2)}
                tooltip="Sample varijansa (s²) - mjera raspršenosti podataka oko srednje vrijednosti"
              />
              <StatPill
                label="Empirijska SD"
                value={fiveDiceCustomSim.stats.sd.toFixed(3)}
                tooltip="Empirijska standardna devijacija iz simulacije - stvarna varijabilnost podataka"
              />
              <StatPill
                label="Teorijska SD (σ)"
                value={theoreticalSd5.toFixed(3)}
                tooltip="Teorijska standardna devijacija za 5 kockica - očekivana vrijednost prema formuli"
              />
              <StatPill
                label="|SD-σ|"
                value={Math.abs(
                  fiveDiceCustomSim.stats.sd - theoreticalSd5,
                ).toFixed(3)}
                tooltip="Apsolutna razlika između empirijske i teorijske SD - pokazuje koliko dobro simulacija odgovara teoriji"
              />
              <StatPill
                label="CV"
                value={`${fiveDiceCustomSim.stats.cv.toFixed(1)}%`}
                tooltip="Koeficijent varijacije (CV = SD/mean × 100%) - relativna mjera varijabilnosti"
              />
              <StatPill
                label="SE"
                value={fiveDiceCustomSim.stats.se.toFixed(3)}
                tooltip="Standardna greška srednje vrijednosti (SE = SD/√n) - preciznost procjene srednje vrijednosti"
              />
              <StatPill
                label="95% CI"
                value={`${fiveDiceCustomSim.stats.ci95Low.toFixed(
                  2,
                )} – ${fiveDiceCustomSim.stats.ci95High.toFixed(2)}`}
                tooltip="95% interval povjerenja za srednju vrijednost - sa 95% sigurnosti, prava srednja vrijednost je u ovom intervalu"
              />
              <StatPill
                label="Broj binova"
                value={fiveDiceCustomSim.hist.length}
                tooltip="Broj intervala u kojima su grupirane vrijednosti za prikaz histograma"
              />
            </div>

            <div style={{ height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fiveDiceCustomSim.hist}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="label"
                    interval="preserveStartEnd"
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" name="Broj pojavljivanja" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          {fiveDiceHists.map((sim) => {
            const explanation =
              sim.n === 3
                ? "Sa samo 3 bacanja histogram je nepravilan (svako bacanje čini ~33%). Premalo podataka → velika varijabilnost."
                : sim.n === 20
                  ? "Sa 20 bacanja počinje se nazirati obrazac, ali još uvijek ima dosta šuma."
                  : sim.n === 40
                    ? "Sa 40 bacanja zvonolik oblik postaje vidljiv. Ovo je trenutak gdje CLT počinje biti jasno primjetan."
                    : sim.n === 200
                      ? "Sa 200 bacanja histogram je stabilan i približava se normalnoj raspodjeli. SE je manji, 95% CI uži."
                      : sim.n === 500
                        ? "Sa 500 bacanja histogram je vrlo gladak. Empirijska SD je blizu teorijske σ — konvergencija je jasna."
                        : "";

            return (
              <ChartCard
                key={sim.n}
                title={`Histogram ${sim.n} bacanja — 5 kocki (binovi izračunati)`}
                explanation={explanation}
              >
                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    flexWrap: "wrap",
                    marginBottom: 10,
                  }}
                >
                  <StatPill label="n" value={sim.stats.n} />
                  <StatPill label="Srednja" value={sim.stats.mean.toFixed(2)} />
                  <StatPill label="Min" value={sim.stats.min} />
                  <StatPill label="Max" value={sim.stats.max} />
                  <StatPill
                    label="Varijansa"
                    value={sim.stats.variance.toFixed(2)}
                  />
                  <StatPill
                    label="Empirijska SD"
                    value={sim.stats.sd.toFixed(3)}
                  />
                  <StatPill
                    label="Teorijska SD (σ)"
                    value={theoreticalSd5.toFixed(3)}
                  />
                  <StatPill
                    label="|SD-σ|"
                    value={Math.abs(sim.stats.sd - theoreticalSd5).toFixed(3)}
                  />
                  <StatPill label="CV" value={`${sim.stats.cv.toFixed(1)}%`} />
                  <StatPill label="SE" value={sim.stats.se.toFixed(3)} />
                  <StatPill
                    label="95% CI"
                    value={`${sim.stats.ci95Low.toFixed(
                      2,
                    )} – ${sim.stats.ci95High.toFixed(2)}`}
                  />
                  <StatPill label="Broj binova" value={sim.hist.length} />
                </div>

                <div style={{ height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={sim.hist}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="label"
                        interval="preserveStartEnd"
                        angle={-45}
                        textAnchor="end"
                        height={80}
                        tick={{ fontSize: 11 }}
                      />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" name="Broj pojavljivanja" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
