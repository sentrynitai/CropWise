
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";

function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const isResults = location.pathname === "/results";

  // Scroll after the destination page has rendered.
  useEffect(() => {
    if (location.pathname !== "/") return;

    const timer = window.setTimeout(() => {
      if (location.hash === "#analysis") {
        const section = document.getElementById("analysis");

        section?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      } else {
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }
    }, 150);

    return () => window.clearTimeout(timer);
  }, [location.pathname, location.hash]);

  // Dashboard navigation
  const handleDashboardClick = (event) => {
    if (location.pathname === "/") {
      event.preventDefault();

      if (location.hash) {
        navigate("/");
      }

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  // Field Analysis navigation
  const handleFieldAnalysisClick = (event) => {
    if (location.pathname === "/") {
      event.preventDefault();

      if (location.hash !== "#analysis") {
        navigate("/#analysis");
      } else {
        document.getElementById("analysis")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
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
        {/* Dashboard */}
        <Link
          to="/"
          onClick={handleDashboardClick}
          className={
            !isResults && !location.hash
              ? "active-nav-link"
              : ""
          }
        >
          <span>🏠</span>
          Dashboard
        </Link>

        {/* Field Analysis */}
        <Link
          to="/#analysis"
          onClick={handleFieldAnalysisClick}
          className={
            !isResults && location.hash === "#analysis"
              ? "active-nav-link"
              : ""
          }
        >
          <span>🌱</span>
          Field Analysis
        </Link>

        {/* Recommendations */}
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

        {/* Soil Analytics */}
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
