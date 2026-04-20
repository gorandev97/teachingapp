import { useState, useEffect } from "react";
import { Routes, Route, NavLink, useLocation } from "react-router-dom";
import {
  MenuIcon,
  XIcon,
  BarChartIcon,
  LineChartIcon,
  TrendingDownIcon,
  InfinityIcon,
  ShuffleIcon,
} from "./icons";
import "./App.css";
import DiceHistograms from "./components/Histogram/index";
import ClickLineFit from "./components/ClickLineFit/index";
import CLT from "./components/CLT";
import LLNRunningMeanPage from "./components/LLN";
import SortingAlgorithms from "./components/SortingAlgorithms";

function App() {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Close the sidebar automatically when navigating on small screens
  useEffect(() => {
    try {
      if (window.innerWidth <= 768) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    } catch (e) {
      // ignore during SSR or unexpected env
    }
  }, [location.pathname]);

  const handleToggleSidebar = () => setIsSidebarOpen((s) => !s);

  const handleNavClick = () => {
    try {
      if (window.innerWidth <= 768) setIsSidebarOpen(false);
    } catch (e) {}
  };

  return (
    <div className="app-root">
      {/* Side Panel - Fixed on Left */}
      <div className={`sidebar ${isSidebarOpen ? "open" : "closed"}`}>
        <div className="sidebar-header">
          <BarChartIcon size={18} />
          <span>Statistika App</span>
        </div>
        <nav className="sidebar-nav">
          <NavLink
            to="/histogram"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            onClick={handleNavClick}
          >
            <BarChartIcon />
            <span>Histogram Kockica</span>
          </NavLink>

          <NavLink
            to="/line-fit"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            onClick={handleNavClick}
          >
            <LineChartIcon />
            <span>Linearna Regresija</span>
          </NavLink>

          <NavLink
            to="/clt"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            onClick={handleNavClick}
          >
            <TrendingDownIcon />
            <span>Centralna Granična Teorema</span>
          </NavLink>

          <NavLink
            to="/lln"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            onClick={handleNavClick}
          >
            <InfinityIcon />
            <span>Zakon velikih brojeva</span>
          </NavLink>

          <NavLink
            to="/sorting"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            onClick={handleNavClick}
          >
            <ShuffleIcon />
            <span>Algoritmi Sortiranja</span>
          </NavLink>
        </nav>
      </div>

      {/* Overlay for mobile when sidebar is open */}
      <div
        className={`sidebar-overlay ${isSidebarOpen ? "open" : ""}`}
        onClick={() => setIsSidebarOpen(false)}
        aria-hidden={!isSidebarOpen}
      />
      {/* Mobile hamburger button (visible on small screens) - moved outside main content so it's always reachable */}
      <button
        className="sidebar-toggle"
        onClick={handleToggleSidebar}
        aria-expanded={isSidebarOpen}
        aria-label={isSidebarOpen ? "Close navigation" : "Open navigation"}
      >
        <span className="toggle-icon" aria-hidden>
          {isSidebarOpen ? <XIcon size={20} /> : <MenuIcon size={20} />}
        </span>
      </button>

      {/* Main Content */}
      <div
        className="main-content"
        style={{ flex: 1, overflow: "auto", background: "#f3f4f6" }}
      >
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
