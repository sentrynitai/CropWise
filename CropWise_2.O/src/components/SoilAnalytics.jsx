
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const readNumber = (value) => {
  if (value === "" || value === null || value === undefined) {
    return null;
  }

  const number = Number(value);

  return Number.isFinite(number) ? number : null;
};

const formatValue = (value, digits = 2) => {
  if (value === null) return "—";

  return value.toLocaleString(undefined, {
    maximumFractionDigits: digits,
  });
};

function SoilAnalytics({ form }) {

  // Read actual farmer inputs.
  const nitrogen = readNumber(form.nitrogen);
  const phosphorus = readNumber(form.phosphorus);
  const potassium = readNumber(form.potassium);

  const temperature = readNumber(form.temperature);
  const humidity = readNumber(form.humidity);
  const rainfall = readNumber(form.rainfall);

  const phValue = readNumber(form.ph);

  // NPK analytics
  const npkData = [
    { name: "Nitrogen", value: nitrogen },
    { name: "Phosphorus", value: phosphorus },
    { name: "Potassium", value: potassium },
  ];

  const hasNpkData = npkData.some(
    (item) => item.value !== null
  );

  // Individual climate metrics.
  const climateMetrics = [
    {
      name: "Temperature",
      value: temperature,
      unit: "°C",
      icon: "🌡️",
      description: "Entered temperature",
      className: "temperature",
    },
    {
      name: "Humidity",
      value: humidity,
      unit: "%",
      icon: "💧",
      description: "Relative humidity",
      className: "humidity",
    },
    {
      name: "Rainfall",
      value: rainfall,
      unit: "mm",
      icon: "🌧️",
      description: "Entered rainfall",
      className: "rainfall",
    },
  ];

  // pH interpretation.
  const phStatus =
    phValue === null
      ? "Not entered"
      : phValue < 7
        ? "Acidic"
        : phValue > 7
          ? "Alkaline"
          : "Neutral";

  const phPosition =
    phValue === null
      ? 0
      : Math.min(100, Math.max(0, (phValue / 14) * 100));

  const tooltipStyle = {
    borderRadius: "10px",
    border: "1px solid #e5ece6",
    boxShadow: "0 5px 18px rgba(23,69,47,0.1)",
    fontSize: "12px",
  };

  return (
    <section className="analytics-section" id="analytics">

      <div className="section-heading">
        <div>
          <h2>Soil & Climate Analytics</h2>
          <p>
            Dynamic analysis of your submitted soil and climate values.
          </p>
        </div>
      </div>

      <div className="analytics-grid">

        {/* NPK ANALYTICS */}

        <div className="analytics-card">
          <h3>🌱 NPK Nutrient Analysis</h3>

          <p className="analytics-description">
            Recorded nitrogen, phosphorus and potassium values.
          </p>

          {hasNpkData ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={npkData}
                margin={{
                  top: 10,
                  right: 10,
                  left: -15,
                  bottom: 5,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#edf2ed"
                />

                <XAxis
                  dataKey="name"
                  tick={{
                    fontSize: 10,
                    fill: "#718075",
                  }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tick={{
                    fontSize: 10,
                    fill: "#879289",
                  }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [
                    `${formatValue(value)} (entered value)`,
                    "Measurement",
                  ]}
                />

                <Bar
                  dataKey="value"
                  name="NPK"
                  fill="#35965b"
                  radius={[7, 7, 0, 0]}
                  barSize={42}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p>No NPK measurements available.</p>
          )}

          <div className="npk-summary">

            <div>
              <span>Nitrogen (N)</span>
              <strong>{formatValue(nitrogen)}</strong>
            </div>

            <div>
              <span>Phosphorus (P)</span>
              <strong>{formatValue(phosphorus)}</strong>
            </div>

            <div>
              <span>Potassium (K)</span>
              <strong>{formatValue(potassium)}</strong>
            </div>

          </div>
        </div>

        {/* SOIL PH ANALYTICS */}

        <div className="analytics-card">
          <h3>🧪 Soil pH Analysis</h3>

          <p className="analytics-description">
            Acidity and alkalinity of the submitted soil pH value.
          </p>

          <div className="ph-analysis">

            <div className="ph-value-display">
              <strong>{formatValue(phValue, 2)}</strong>
              <span>Soil pH</span>
            </div>

            <span
              className={`ph-status ${
                phValue === null
                  ? "unknown"
                  : phValue < 7
                    ? "acidic"
                    : phValue > 7
                      ? "alkaline"
                      : "neutral"
              }`}
            >
              {phStatus}
            </span>

            <div className="ph-scale-container">

              <div className="ph-scale">

                <div
                  className="ph-indicator"
                  style={{
                    left: `${phPosition}%`,
                    display: phValue === null ? "none" : "block",
                  }}
                />

              </div>

              <div className="ph-scale-labels">
                <span>0 · Acidic</span>
                <span>7 · Neutral</span>
                <span>14 · Alkaline</span>
              </div>

            </div>

            <p className="ph-description">
              {phValue === null
                ? "Enter a soil pH value to view its analysis."
                : phValue < 7
                  ? "Your entered soil pH is on the acidic side of the scale."
                  : phValue > 7
                    ? "Your entered soil pH is on the alkaline side of the scale."
                    : "Your entered soil pH is neutral."}
            </p>

          </div>
        </div>

        {/* CLIMATE ANALYTICS */}

        <div className="analytics-card climate-card">
          <h3>🌤️ Climate Analytics</h3>

          <p className="analytics-description">
            Individual climate measurements from your form.
          </p>

          <div className="climate-metrics">

            {climateMetrics.map((metric) => (

              <div
                className={`climate-metric ${metric.className}`}
                key={metric.name}
              >

                <div className="climate-metric-icon">
                  {metric.icon}
                </div>

                <div className="climate-metric-content">

                  <span>{metric.name}</span>

                  <strong>
                    {formatValue(metric.value, 2)}
                    <small>{metric.unit}</small>
                  </strong>

                  <p>{metric.description}</p>

                </div>

              </div>

            ))}

          </div>
        </div>

      </div>

      {/* SOIL MEASUREMENT SUMMARY */}

      <div className="soil-health-summary">

        <div className="soil-health-heading">
          <span>🌿</span>

          <div>
            <h3>Field Measurement Summary</h3>
            <p>Overview of your submitted agricultural data.</p>
          </div>
        </div>

        <div className="soil-health-grid">

          <div>
            <span>Soil pH</span>
            <strong>{formatValue(phValue)}</strong>
            <small>{phStatus}</small>
          </div>

          <div>
            <span>Temperature</span>
            <strong>
              {formatValue(temperature)} °C
            </strong>
          </div>

          <div>
            <span>Humidity</span>
            <strong>
              {formatValue(humidity)}%
            </strong>
          </div>

          <div>
            <span>Rainfall</span>
            <strong>
              {formatValue(rainfall)} mm
            </strong>
          </div>

        </div>

        <p className="soil-health-note">
          These visuals summarize submitted measurements.
          NPK sufficiency and crop-specific soil suitability
          require verified laboratory reference ranges and
          locally appropriate agricultural recommendations.
        </p>

      </div>

    </section>
  );
}

export default SoilAnalytics;
