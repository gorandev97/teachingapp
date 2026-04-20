import { SIDES } from "./types";
import type { Stats } from "./types";

export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function rollDice(numDice: number, sides = SIDES): number {
  let sum = 0;
  for (let i = 0; i < numDice; i++) sum += randInt(1, sides);
  return sum;
}

export function simulateValues(
  numDice: number,
  throwsCount: number,
  sides = SIDES,
): { values: number[] } {
  const values: number[] = [];
  for (let i = 0; i < throwsCount; i++) values.push(rollDice(numDice, sides));
  return { values };
}

export function calcStats(values: number[]): Stats {
  const n = values.length;
  if (!n) {
    return {
      n: 0,
      mean: 0,
      min: 0,
      max: 0,
      variance: 0,
      sd: 0,
      cv: 0,
      se: 0,
      ci95Low: 0,
      ci95High: 0,
    };
  }

  let min = Infinity;
  let max = -Infinity;
  let sum = 0;

  for (const v of values) {
    min = Math.min(min, v);
    max = Math.max(max, v);
    sum += v;
  }

  const mean = sum / n;

  let sse = 0;
  for (const v of values) sse += (v - mean) * (v - mean);

  const variance = n > 1 ? sse / (n - 1) : 0;
  const sd = Math.sqrt(variance);
  const se = sd / Math.sqrt(n);

  const z = 1.96;
  const ci95Low = mean - z * se;
  const ci95High = mean + z * se;

  const cv = mean !== 0 ? (sd / Math.abs(mean)) * 100 : 0;

  return { n, mean, min, max, variance, sd, cv, se, ci95Low, ci95High };
}

export function buildHistogram(values: number[], binCount?: number) {
  if (!values.length) return [];

  const min = Math.min(...values);
  const max = Math.max(...values);
  const n = values.length;

  const isDiscrete = values.every((v) => Number.isInteger(v));

  if (isDiscrete) {
    const range = max - min + 1;
    const k = Math.max(1, binCount ?? Math.round(Math.sqrt(n)));
    const step = Math.max(1, Math.ceil(range / k));

    const binCountFinal = Math.ceil(range / step);

    const bins = Array.from({ length: binCountFinal }, (_, i) => {
      const from = min + i * step;
      const to = Math.min(max + 1, from + step);
      return { from, to, count: 0 };
    });

    for (const v of values) {
      const idx = Math.min(Math.floor((v - min) / step), bins.length - 1);
      bins[idx].count++;
    }

    return bins.map((b) => ({
      label: `[${b.from}, ${b.to - 1}]`,
      count: b.count,
    }));
  }

  const k = Math.max(1, binCount ?? Math.round(Math.sqrt(n)));
  if (min === max) return [{ label: `[${min}, ${max}]`, count: n }];

  const binWidth = (max - min) / k;
  const bins = Array.from({ length: k }, (_, i) => ({
    from: min + i * binWidth,
    to: min + (i + 1) * binWidth,
    count: 0,
  }));

  for (const v of values) {
    const idx = Math.min(Math.floor((v - min) / binWidth), k - 1);
    bins[idx].count++;
  }

  return bins.map((b, idx) => ({
    label:
      idx === bins.length - 1
        ? `[${b.from.toFixed(1)}, ${b.to.toFixed(1)}]`
        : `[${b.from.toFixed(1)}, ${b.to.toFixed(1)})`,
    count: b.count,
  }));
}

export function exactDistribution(numDice: number, sides = SIDES) {
  const minSum = numDice * 1;
  const maxSum = numDice * sides;

  let ways = new Map<number, number>();
  ways.set(0, 1);

  for (let d = 0; d < numDice; d++) {
    const next = new Map<number, number>();
    for (const [partialSum, count] of ways.entries()) {
      for (let face = 1; face <= sides; face++) {
        const s = partialSum + face;
        next.set(s, (next.get(s) ?? 0) + count);
      }
    }
    ways = next;
  }

  const totalOutcomes = Math.pow(sides, numDice);

  const data: Array<{ sum: number; ways: number; percent: number }> = [];
  for (let s = minSum; s <= maxSum; s++) {
    const w = ways.get(s) ?? 0;
    data.push({
      sum: s,
      ways: w,
      percent: (w / totalOutcomes) * 100,
    });
  }

  return { data, totalOutcomes };
}

export function mergeForCompare(
  dist1: Array<{ sum: number; percent: number }>,
  dist2: Array<{ sum: number; percent: number }>,
) {
  const map = new Map<number, { sum: number; p1: number; p2: number }>();
  for (const d of dist1) map.set(d.sum, { sum: d.sum, p1: d.percent, p2: 0 });
  for (const d of dist2) {
    const e = map.get(d.sum);
    if (e) e.p2 = d.percent;
    else map.set(d.sum, { sum: d.sum, p1: 0, p2: d.percent });
  }
  return Array.from(map.values()).sort((a, b) => a.sum - b.sum);
}
