
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";

function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const isResults = location.pathname === "/results";

  // Scroll to Field Information when arriving at the dashboard with #analysis.
  useEffect(() => {
    if (location.pathname === "/" && location.hash === "#analysis") {
      requestAnimationFrame(() => {
        document.getElementById("analysis")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  }, [location.pathname, location.hash]);

  // Handle clicks when already on the dashboard.
  const handleFieldAnalysisClick = (event) => {
    if (location.pathname === "/") {
      event.preventDefault();

      if (location.hash !== "#analysis") {
        navigate("/#analysis");
      }

      requestAnimationFrame(() => {
        document.getElementById("analysis")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  };

  return (
    <aside className="sidebar">
      <Link to="/" className="brand">
        <span className="brand-icon">🌱</span>
        <h2>CropWise</h2>
      </Link>

      <p className="sidebar-label">WORKSPACE</p>

      <nav className="sidebar-nav">
        <Link to="/" className={!isResults ? "active-nav-link" : ""}>
          <span>🏠</span>
          Dashboard
        </Link>

        <Link
          to="/#analysis"
          onClick={handleFieldAnalysisClick}
        >
          <span>🌱</span>
          Field Analysis
        </Link>

        <Link
          to="/results"
          className={
            isResults && location.hash !== "#analytics"
              ? "active-nav-link"
              : ""
          }
        >
          <span>🌾</span>
          Recommendations
        </Link>

        <Link
          to="/results#analytics"
          className={
            isResults && location.hash === "#analytics"
              ? "active-nav-link"
              : ""
          }
        >
          <span>📊</span>
          Soil Analytics
        </Link>
      </nav>

      <div className="sidebar-footer">
        <p>🌍 Smart Agriculture</p>
        <small>Growing a smarter future.</small>
        <small>CropWise © 2026</small>
      </div>
    </aside>
  );
}

export default Sidebar;
