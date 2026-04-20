import { useState, useEffect, useRef } from "react";
import {
  ShuffleIcon,
  DiceIcon,
  PlayIcon,
  PauseIcon,
  RefreshIcon,
} from "../icons";

type Algorithm = "bubble" | "selection" | "insertion" | "quick" | "merge";

interface Step {
  array: number[];
  comparing?: [number, number];
  swapping?: [number, number];
  sorted?: number[];
  pivot?: number;
}

export default function SortingAlgorithms() {
  const [algorithm, setAlgorithm] = useState<Algorithm>("bubble");
  const [array, setArray] = useState<number[]>([]);
  const [steps, setSteps] = useState<Step[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(100);
  const [arraySize, setArraySize] = useState(20);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (isPlaying && currentStep < steps.length - 1) {
      intervalRef.current = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, speed);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, currentStep, steps.length, speed]);

  const generateRandomArray = () => {
    const newArray = Array.from(
      { length: arraySize },
      () => Math.floor(Math.random() * 100) + 1,
    );
    setArray(newArray);
    setSteps([]);
    setCurrentStep(0);
    setIsPlaying(false);
  };

  const bubbleSort = (arr: number[]): Step[] => {
    const steps: Step[] = [];
    const array = [...arr];
    const sorted: number[] = [];

    steps.push({ array: [...array], sorted: [...sorted] });

    for (let i = 0; i < array.length - 1; i++) {
      for (let j = 0; j < array.length - i - 1; j++) {
        steps.push({
          array: [...array],
          comparing: [j, j + 1],
          sorted: [...sorted],
        });

        if (array[j] > array[j + 1]) {
          [array[j], array[j + 1]] = [array[j + 1], array[j]];
          steps.push({
            array: [...array],
            swapping: [j, j + 1],
            sorted: [...sorted],
          });
        }
      }
      sorted.push(array.length - i - 1);
    }
    sorted.push(0);
    steps.push({ array: [...array], sorted: [...sorted] });

    return steps;
  };

  const selectionSort = (arr: number[]): Step[] => {
    const steps: Step[] = [];
    const array = [...arr];
    const sorted: number[] = [];

    steps.push({ array: [...array], sorted: [...sorted] });

    for (let i = 0; i < array.length - 1; i++) {
      let minIdx = i;

      for (let j = i + 1; j < array.length; j++) {
        steps.push({
          array: [...array],
          comparing: [minIdx, j],
          sorted: [...sorted],
        });

        if (array[j] < array[minIdx]) {
          minIdx = j;
        }
      }

      if (minIdx !== i) {
        [array[i], array[minIdx]] = [array[minIdx], array[i]];
        steps.push({
          array: [...array],
          swapping: [i, minIdx],
          sorted: [...sorted],
        });
      }

      sorted.push(i);
    }
    sorted.push(array.length - 1);
    steps.push({ array: [...array], sorted: [...sorted] });

    return steps;
  };

  const insertionSort = (arr: number[]): Step[] => {
    const steps: Step[] = [];
    const array = [...arr];
    const sorted: number[] = [0];

    steps.push({ array: [...array], sorted: [...sorted] });

    for (let i = 1; i < array.length; i++) {
      const key = array[i];
      let j = i - 1;

      steps.push({
        array: [...array],
        comparing: [i, j],
        sorted: [...sorted],
      });

      while (j >= 0 && array[j] > key) {
        array[j + 1] = array[j];
        steps.push({
          array: [...array],
          swapping: [j, j + 1],
          sorted: [...sorted],
        });
        j--;

        if (j >= 0) {
          steps.push({
            array: [...array],
            comparing: [j + 1, j],
            sorted: [...sorted],
          });
        }
      }

      array[j + 1] = key;
      sorted.push(i);
      steps.push({ array: [...array], sorted: [...sorted] });
    }

    return steps;
  };

  const quickSort = (arr: number[]): Step[] => {
    const steps: Step[] = [];
    const array = [...arr];
    const sorted: number[] = [];

    steps.push({ array: [...array], sorted: [...sorted] });

    const partition = (low: number, high: number): number => {
      const pivot = array[high];
      steps.push({ array: [...array], pivot: high, sorted: [...sorted] });

      let i = low - 1;

      for (let j = low; j < high; j++) {
        steps.push({
          array: [...array],
          comparing: [j, high],
          pivot: high,
          sorted: [...sorted],
        });

        if (array[j] < pivot) {
          i++;
          [array[i], array[j]] = [array[j], array[i]];
          steps.push({
            array: [...array],
            swapping: [i, j],
            pivot: high,
            sorted: [...sorted],
          });
        }
      }

      [array[i + 1], array[high]] = [array[high], array[i + 1]];
      steps.push({
        array: [...array],
        swapping: [i + 1, high],
        sorted: [...sorted],
      });

      return i + 1;
    };

    const quickSortHelper = (low: number, high: number) => {
      if (low < high) {
        const pi = partition(low, high);
        sorted.push(pi);

        quickSortHelper(low, pi - 1);
        quickSortHelper(pi + 1, high);
      } else if (low === high) {
        sorted.push(low);
      }
    };

    quickSortHelper(0, array.length - 1);
    steps.push({ array: [...array], sorted: [...sorted] });

    return steps;
  };

  const mergeSort = (arr: number[]): Step[] => {
    const steps: Step[] = [];
    const array = [...arr];
    const sorted: number[] = [];

    steps.push({ array: [...array], sorted: [...sorted] });

    const merge = (left: number, mid: number, right: number) => {
      const leftArr = array.slice(left, mid + 1);
      const rightArr = array.slice(mid + 1, right + 1);

      let i = 0,
        j = 0,
        k = left;

      while (i < leftArr.length && j < rightArr.length) {
        steps.push({
          array: [...array],
          comparing: [left + i, mid + 1 + j],
          sorted: [...sorted],
        });

        if (leftArr[i] <= rightArr[j]) {
          array[k] = leftArr[i];
          i++;
        } else {
          array[k] = rightArr[j];
          j++;
        }

        steps.push({ array: [...array], sorted: [...sorted] });
        k++;
      }

      while (i < leftArr.length) {
        array[k] = leftArr[i];
        steps.push({ array: [...array], sorted: [...sorted] });
        i++;
        k++;
      }

      while (j < rightArr.length) {
        array[k] = rightArr[j];
        steps.push({ array: [...array], sorted: [...sorted] });
        j++;
        k++;
      }
    };

    const mergeSortHelper = (left: number, right: number) => {
      if (left < right) {
        const mid = Math.floor((left + right) / 2);
        mergeSortHelper(left, mid);
        mergeSortHelper(mid + 1, right);
        merge(left, mid, right);

        if (left === 0 && right === array.length - 1) {
          for (let i = 0; i < array.length; i++) {
            sorted.push(i);
          }
        }
      }
    };

    mergeSortHelper(0, array.length - 1);
    steps.push({ array: [...array], sorted: [...sorted] });

    return steps;
  };

  const runAlgorithm = () => {
    if (array.length === 0) return;

    let algorithmSteps: Step[] = [];

    switch (algorithm) {
      case "bubble":
        algorithmSteps = bubbleSort(array);
        break;
      case "selection":
        algorithmSteps = selectionSort(array);
        break;
      case "insertion":
        algorithmSteps = insertionSort(array);
        break;
      case "quick":
        algorithmSteps = quickSort(array);
        break;
      case "merge":
        algorithmSteps = mergeSort(array);
        break;
    }

    setSteps(algorithmSteps);
    setCurrentStep(0);
  };

  const currentArray =
    steps.length > 0 ? steps[currentStep].array : array.length > 0 ? array : [];
  const currentComparing =
    steps.length > 0 ? steps[currentStep].comparing : undefined;
  const currentSwapping =
    steps.length > 0 ? steps[currentStep].swapping : undefined;
  const currentSorted = steps.length > 0 ? steps[currentStep].sorted || [] : [];
  const currentPivot = steps.length > 0 ? steps[currentStep].pivot : undefined;

  const maxValue = Math.max(
    ...(currentArray.length > 0 ? currentArray : [100]),
  );

  const getBarColor = (index: number): string => {
    if (currentSorted.includes(index)) return "#10b981";
    if (currentPivot === index) return "#f59e0b";
    if (currentSwapping?.includes(index)) return "#ef4444";
    if (currentComparing?.includes(index)) return "#3b82f6";
    return "#6b7280";
  };

  const algorithmInfo = {
    bubble: {
      name: "Bubble Sort",
      description:
        "Ponavlja se prolazak kroz listu, upoređujući susjedne elemente i mijenjajući ih ako su u pogrešnom redoslijedu.",
      complexity: "O(n²)",
    },
    selection: {
      name: "Selection Sort",
      description:
        "Pronalazi najmanji element iz nesortirane liste i stavlja ga na početak.",
      complexity: "O(n²)",
    },
    insertion: {
      name: "Insertion Sort",
      description:
        "Gradi sortiranu listu jedan element po element, umetajući elemente na pravu poziciju.",
      complexity: "O(n²)",
    },
    quick: {
      name: "Quick Sort",
      description:
        "Dijeli listu na manje dijelove koristeći pivot element, rekurzivno sortira.",
      complexity: "O(n log n)",
    },
    merge: {
      name: "Merge Sort",
      description:
        "Dijeli listu na pola, rekurzivno sortira dijelove i spaja sortirane dijelove.",
      complexity: "O(n log n)",
    },
  };

  return (
    <div
      className="page sorting-page"
      style={{
        padding: 24,
        fontFamily: "system-ui, -apple-system, sans-serif",
        maxWidth: 1400,
        margin: "0 auto",
      }}
    >
      <h1
        style={{
          fontSize: 28,
          marginBottom: 8,
          color: "#1f2937",
          display: "flex",
          gap: 10,
          alignItems: "center",
        }}
      >
        <ShuffleIcon />
        <span>Algoritmi Sortiranja</span>
      </h1>
      <p style={{ color: "#6b7280", marginBottom: 24, fontSize: 15 }}>
        Animirana vizualizacija raznih algoritama sortiranja
      </p>

      {/* Algorithm Tabs */}
      <div
        style={{
          display: "flex",
          gap: 8,
          marginBottom: 20,
          flexWrap: "wrap",
          borderBottom: "2px solid #e5e7eb",
          paddingBottom: 12,
        }}
      >
        {(
          ["bubble", "selection", "insertion", "quick", "merge"] as Algorithm[]
        ).map((algo) => (
          <button
            key={algo}
            onClick={() => {
              setAlgorithm(algo);
              setSteps([]);
              setCurrentStep(0);
              setIsPlaying(false);
            }}
            style={{
              padding: "10px 16px",
              borderRadius: "8px 8px 0 0",
              border: "none",
              background: algorithm === algo ? "#3b82f6" : "#f3f4f6",
              color: algorithm === algo ? "white" : "#374151",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: 14,
              transition: "all 0.2s",
            }}
          >
            {algorithmInfo[algo].name}
          </button>
        ))}
      </div>

      {/* Algorithm Info */}
      <div
        style={{
          background: "#f0f9ff",
          padding: 16,
          borderRadius: 12,
          border: "2px solid #3b82f6",
          marginBottom: 20,
        }}
      >
        <h3 style={{ marginTop: 0, marginBottom: 8, color: "#1e40af" }}>
          {algorithmInfo[algorithm].name}
        </h3>
        <p style={{ margin: 0, marginBottom: 8, lineHeight: 1.6 }}>
          {algorithmInfo[algorithm].description}
        </p>
        <p style={{ margin: 0, fontWeight: 600, color: "#1e40af" }}>
          Vremenska složenost: {algorithmInfo[algorithm].complexity}
        </p>
      </div>

      {/* Controls */}
      <div
        style={{
          background: "white",
          padding: 20,
          borderRadius: 12,
          border: "2px solid #e5e7eb",
          marginBottom: 20,
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 12,
            flexWrap: "wrap",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <button
            onClick={generateRandomArray}
            style={{
              padding: "10px 20px",
              background: "#10b981",
              color: "white",
              border: "none",
              borderRadius: 8,
              fontWeight: 600,
              cursor: "pointer",
              fontSize: 14,
              display: "inline-flex",
              gap: 8,
              alignItems: "center",
            }}
          >
            <DiceIcon />
            <span>Random</span>
          </button>

          <button
            onClick={runAlgorithm}
            disabled={array.length === 0}
            style={{
              padding: "10px 20px",
              background: array.length === 0 ? "#d1d5db" : "#3b82f6",
              color: "white",
              border: "none",
              borderRadius: 8,
              fontWeight: 600,
              cursor: array.length === 0 ? "not-allowed" : "pointer",
              fontSize: 14,
            }}
          >
            <span
              style={{ display: "inline-flex", gap: 8, alignItems: "center" }}
            >
              <PlayIcon /> <span>Sortiraj</span>
            </span>
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            disabled={steps.length === 0}
            style={{
              padding: "10px 20px",
              background: steps.length === 0 ? "#d1d5db" : "#f59e0b",
              color: "white",
              border: "none",
              borderRadius: 8,
              fontWeight: 600,
              cursor: steps.length === 0 ? "not-allowed" : "pointer",
              fontSize: 14,
              display: "inline-flex",
              gap: 8,
              alignItems: "center",
            }}
          >
            {isPlaying ? (
              <>
                <PauseIcon />
                <span>Pauza</span>
              </>
            ) : (
              <>
                <PlayIcon />
                <span>Play</span>
              </>
            )}
          </button>

          <button
            onClick={() => {
              setSteps([]);
              setCurrentStep(0);
              setIsPlaying(false);
            }}
            disabled={steps.length === 0}
            style={{
              padding: "10px 20px",
              background: steps.length === 0 ? "#d1d5db" : "#ef4444",
              color: "white",
              border: "none",
              borderRadius: 8,
              fontWeight: 600,
              cursor: steps.length === 0 ? "not-allowed" : "pointer",
              fontSize: 14,
            }}
          >
            <RefreshIcon />
            <span>Reset</span>
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 16,
          }}
        >
          <div>
            <label
              style={{
                display: "block",
                fontWeight: 600,
                marginBottom: 8,
                color: "#374151",
              }}
            >
              Veličina niza: {arraySize}
            </label>
            <input
              type="range"
              min="5"
              max="50"
              value={arraySize}
              onChange={(e) => setArraySize(Number(e.target.value))}
              style={{ width: "100%", cursor: "pointer" }}
            />
          </div>

          <div>
            <label
              style={{
                display: "block",
                fontWeight: 600,
                marginBottom: 8,
                color: "#374151",
              }}
            >
              Brzina (ms): {speed}
            </label>
            <input
              type="range"
              min="10"
              max="500"
              step="10"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              style={{ width: "100%", cursor: "pointer" }}
            />
          </div>
        </div>

        {steps.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <label
              style={{
                display: "block",
                fontWeight: 600,
                marginBottom: 8,
                color: "#374151",
              }}
            >
              Korak: {currentStep + 1} / {steps.length}
            </label>
            <input
              type="range"
              min="0"
              max={steps.length - 1}
              value={currentStep}
              onChange={(e) => {
                setCurrentStep(Number(e.target.value));
                setIsPlaying(false);
              }}
              style={{ width: "100%", cursor: "pointer" }}
            />
          </div>
        )}
      </div>

      {/* Visualization */}
      <div
        className="sorting-visualization"
        style={{
          background: "white",
          padding: 20,
          borderRadius: 12,
          border: "2px solid #e5e7eb",
          minHeight: 400,
        }}
      >
        {currentArray.length > 0 ? (
          <>
            <div
              className="bars-container"
              style={{
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "center",
                gap: 2,
                height: 350,
                padding: "20px 10px",
              }}
            >
              {currentArray.map((value, index) => (
                <div
                  key={index}
                  style={{
                    flex: 1,
                    background: getBarColor(index),
                    height: `${(value / maxValue) * 100}%`,
                    minHeight: 20,
                    display: "flex",
                    alignItems: "flex-end",
                    justifyContent: "center",
                    color: "white",
                    fontSize: currentArray.length > 30 ? 10 : 12,
                    fontWeight: 600,
                    padding: "4px 2px",
                    borderRadius: "4px 4px 0 0",
                    transition: "all 0.3s ease",
                    maxWidth: 60,
                  }}
                >
                  {currentArray.length <= 30 && value}
                </div>
              ))}
            </div>

            {/* Legend */}
            <div
              style={{
                display: "flex",
                gap: 16,
                justifyContent: "center",
                marginTop: 20,
                flexWrap: "wrap",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div
                  style={{
                    width: 16,
                    height: 16,
                    background: "#6b7280",
                    borderRadius: 4,
                  }}
                />
                <span style={{ fontSize: 13 }}>Nesortirano</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div
                  style={{
                    width: 16,
                    height: 16,
                    background: "#3b82f6",
                    borderRadius: 4,
                  }}
                />
                <span style={{ fontSize: 13 }}>Poređenje</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div
                  style={{
                    width: 16,
                    height: 16,
                    background: "#ef4444",
                    borderRadius: 4,
                  }}
                />
                <span style={{ fontSize: 13 }}>Zamjena</span>
              </div>
              {algorithm === "quick" && (
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div
                    style={{
                      width: 16,
                      height: 16,
                      background: "#f59e0b",
                      borderRadius: 4,
                    }}
                  />
                  <span style={{ fontSize: 13 }}>Pivot</span>
                </div>
              )}
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div
                  style={{
                    width: 16,
                    height: 16,
                    background: "#10b981",
                    borderRadius: 4,
                  }}
                />
                <span style={{ fontSize: 13 }}>Sortirano</span>
              </div>
            </div>
          </>
        ) : (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: 350,
              color: "#6b7280",
              fontSize: 16,
            }}
          >
            Klikni "Random" da generišeš niz brojeva
          </div>
        )}
      </div>
    </div>
  );
}
