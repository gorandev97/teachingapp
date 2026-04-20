export type Mode = "5dice" | "prob2and1" | "prob3" | "2dice";

export const SIDES = 6;

export interface Stats {
  n: number;
  mean: number;
  min: number;
  max: number;
  variance: number;
  sd: number;
  cv: number;
  se: number;
  ci95Low: number;
  ci95High: number;
}

export interface HistogramBin {
  label: string;
  count: number;
}

export interface DistributionData {
  sum: number;
  ways: number;
  percent: number;
}

export interface SimulationResult {
  values: number[];
  stats: Stats;
  hist: HistogramBin[];
  n?: number;
}
