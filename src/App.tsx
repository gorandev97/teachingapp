import { Routes, Route, Link, useLocation } from "react-router-dom";
import "./App.css";
import DiceHistograms from "./components/Histogram/index";
import ClickLineFit from "./components/ClickLineFit/index";
import CLT from "./components/CLT";
import LLNRunningMeanPage from "./components/LLN";
import SortingAlgorithms from "./components/SortingAlgorithms";

function App() {
  const location = useLocation();

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        width: "100vw",
        fontFamily: "system-ui, -apple-system, sans-serif",
        overflow: "hidden",
        margin: 0,
        padding: 0,
      }}
    >
      {/* Side Panel - Fixed on Left */}
      <div
        style={{
          width: 250,
          background: "#1f2937",
          color: "white",
          display: "flex",
          flexDirection: "column",
          borderRight: "1px solid #374151",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            padding: "20px 16px",
            borderBottom: "1px solid #374151",
            fontSize: 18,
            fontWeight: 700,
          }}
        >
          📊 Statistika App
        </div>

        <nav style={{ flex: 1, padding: "12px 0" }}>
          <Link
            to="/histogram"
            style={{
              display: "block",
              width: "100%",
              padding: "12px 16px",
              background:
                location.pathname === "/histogram" ? "#3b82f6" : "transparent",
              color: "white",
              border: "none",
              textAlign: "left",
              cursor: "pointer",
              fontSize: 15,
              fontWeight: location.pathname === "/histogram" ? 600 : 400,
              transition: "all 0.2s",
              borderLeft:
                location.pathname === "/histogram"
                  ? "3px solid #60a5fa"
                  : "3px solid transparent",
              textDecoration: "none",
              boxSizing: "border-box",
            }}
            onMouseEnter={(e) => {
              if (location.pathname !== "/histogram") {
                e.currentTarget.style.background = "#374151";
              }
            }}
            onMouseLeave={(e) => {
              if (location.pathname !== "/histogram") {
                e.currentTarget.style.background = "transparent";
              }
            }}
          >
            📊 Histogram Kockica
          </Link>

          <Link
            to="/line-fit"
            style={{
              display: "block",
              width: "100%",
              padding: "12px 16px",
              background:
                location.pathname === "/line-fit" ? "#3b82f6" : "transparent",
              color: "white",
              border: "none",
              textAlign: "left",
              cursor: "pointer",
              fontSize: 15,
              fontWeight: location.pathname === "/line-fit" ? 600 : 400,
              transition: "all 0.2s",
              borderLeft:
                location.pathname === "/line-fit"
                  ? "3px solid #60a5fa"
                  : "3px solid transparent",
              textDecoration: "none",
              boxSizing: "border-box",
            }}
            onMouseEnter={(e) => {
              if (location.pathname !== "/line-fit") {
                e.currentTarget.style.background = "#374151";
              }
            }}
            onMouseLeave={(e) => {
              if (location.pathname !== "/line-fit") {
                e.currentTarget.style.background = "transparent";
              }
            }}
          >
            📈 Linearna Regresija
          </Link>

          <Link
            to="/clt"
            style={{
              display: "block",
              width: "100%",
              padding: "12px 16px",
              background:
                location.pathname === "/clt" ? "#3b82f6" : "transparent",
              color: "white",
              border: "none",
              textAlign: "left",
              cursor: "pointer",
              fontSize: 15,
              fontWeight: location.pathname === "/clt" ? 600 : 400,
              transition: "all 0.2s",
              borderLeft:
                location.pathname === "/clt"
                  ? "3px solid #60a5fa"
                  : "3px solid transparent",
              textDecoration: "none",
              boxSizing: "border-box",
            }}
            onMouseEnter={(e) => {
              if (location.pathname !== "/clt") {
                e.currentTarget.style.background = "#374151";
              }
            }}
            onMouseLeave={(e) => {
              if (location.pathname !== "/clt") {
                e.currentTarget.style.background = "transparent";
              }
            }}
          >
            📉 Centralna Granična Teorema
          </Link>
          <Link
            to="/lln"
            style={{
              display: "block",
              width: "100%",
              padding: "12px 16px",
              background:
                location.pathname === "/lln" ? "#3b82f6" : "transparent",
              color: "white",
              border: "none",
              textAlign: "left",
              cursor: "pointer",
              fontSize: 15,
              fontWeight: location.pathname === "/lln" ? 600 : 400,
              transition: "all 0.2s",
              borderLeft:
                location.pathname === "/lln"
                  ? "3px solid #60a5fa"
                  : "3px solid transparent",
              textDecoration: "none",
              boxSizing: "border-box",
            }}
            onMouseEnter={(e) => {
              if (location.pathname !== "/lln") {
                e.currentTarget.style.background = "#374151";
              }
            }}
            onMouseLeave={(e) => {
              if (location.pathname !== "/lln") {
                e.currentTarget.style.background = "transparent";
              }
            }}
          >
            ∞ Zakon velikih brojeva
          </Link>

          <Link
            to="/sorting"
            style={{
              display: "block",
              width: "100%",
              padding: "12px 16px",
              background:
                location.pathname === "/sorting" ? "#3b82f6" : "transparent",
              color: "white",
              border: "none",
              textAlign: "left",
              cursor: "pointer",
              fontSize: 15,
              fontWeight: location.pathname === "/sorting" ? 600 : 400,
              transition: "all 0.2s",
              borderLeft:
                location.pathname === "/sorting"
                  ? "3px solid #60a5fa"
                  : "3px solid transparent",
              textDecoration: "none",
              boxSizing: "border-box",
            }}
            onMouseEnter={(e) => {
              if (location.pathname !== "/sorting") {
                e.currentTarget.style.background = "#374151";
              }
            }}
            onMouseLeave={(e) => {
              if (location.pathname !== "/sorting") {
                e.currentTarget.style.background = "transparent";
              }
            }}
          >
            🔢 Algoritmi Sortiranja
          </Link>
        </nav>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, overflow: "auto", background: "#f3f4f6" }}>
        <Routes>
          <Route path="/" element={<DiceHistograms />} />
          <Route path="/histogram" element={<DiceHistograms />} />
          <Route path="/line-fit" element={<ClickLineFit />} />
          <Route path="/clt" element={<CLT />} />
          <Route path="/lln" element={<LLNRunningMeanPage />} />
          <Route path="/sorting" element={<SortingAlgorithms />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
