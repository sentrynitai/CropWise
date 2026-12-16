import { Link, useLocation } from "react-router-dom";

function Sidebar() {
  const location = useLocation();
  const isResults = location.pathname === "/results";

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

        <Link to="/#analysis">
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
