
function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-icon">🌱</span>
        <h2>CropWise</h2>
      </div>

      <p className="sidebar-label">WORKSPACE</p>

      <nav className="sidebar-nav">
        <a href="#home">
          <span>🏠</span>
          Dashboard
        </a>

        <a href="#analysis">
          <span>🌱</span>
          Field Analysis
        </a>

        <a href="#results">
          <span>🌾</span>
          Recommendations
        </a>

        <a href="#analytics">
          <span>📊</span>
          Soil Analytics
        </a>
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
