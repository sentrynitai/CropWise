
import { useEffect, useState } from "react";
import { getWeather } from "../services/weatherService";

function weatherIcon(code) {
  if (code === 0) return "☀️";

  if ([1, 2].includes(code)) return "🌤️";

  if (code === 3) return "☁️";

  if ([45, 48].includes(code)) return "🌫️";

  if ([51, 53, 55, 56, 57].includes(code)) return "🌦️";

  if ([61, 63, 65, 66, 67].includes(code)) return "🌧️";

  if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️";

  if ([80, 81, 82].includes(code)) return "🌧️";

  if ([95, 96, 99].includes(code)) return "⛈️";

  return "🌤️";
}

function formatDate(date) {
  return new Date(`${date}T12:00:00`).toLocaleDateString(
    "en-IN",
    {
      weekday: "short",
      day: "numeric",
      month: "short",
    }
  );
}

function WeatherDashboard({ location }) {

  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const village = location?.village?.trim() || "";
  const district = location?.district?.trim() || "";
  const state = location?.state?.trim() || "";

  useEffect(() => {

    if (!village || !district || !state) {
      setWeather(null);
      setError("");
      return;
    }

    const controller = new AbortController();

    const loadWeather = async () => {

      setLoading(true);
      setWeather(null);
      setError("");

      try {

        const result = await getWeather(
          {
            village,
            district,
            state,
          },
          {
            signal: controller.signal,
          }
        );

        if (!controller.signal.aborted) {
          setWeather(result);
        }

      } catch (err) {

        if (!controller.signal.aborted) {
          setError(
            err.message ||
            "Unable to load weather information."
          );
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadWeather();

    return () => controller.abort();

  }, [village, district, state, refreshKey]);

  return (
    <section className="weather-section" id="weather">

      <div className="section-heading">
        <div>
          <h2>🌤️ Live Weather & Forecast</h2>

          <p>
            Current weather conditions for your selected field location.
          </p>
        </div>

        <button
          type="button"
          className="weather-refresh-btn"
          onClick={() => setRefreshKey((key) => key + 1)}
          disabled={loading}
        >
          {loading ? "Loading..." : "↻ Refresh"}
        </button>
      </div>

      {loading && (
        <div className="weather-message" role="status">
          <span>🌍</span>
          <p>Fetching local weather conditions...</p>
        </div>
      )}

      {error && (
        <div className="weather-error" role="alert">
          <p>⚠️ {error}</p>

          <button
            type="button"
            onClick={() => setRefreshKey((key) => key + 1)}
            disabled={loading}
          >
            Try Again
          </button>
        </div>
      )}

      {weather && (
        <>
          <div className="weather-location">
            <div>
              <strong>
                📍 {weather.resolved_location.name},{" "}
                {weather.resolved_location.district},{" "}
                {weather.resolved_location.state}
              </strong>

              <p>
                {weather.resolved_location.resolution_level === "district"
                  ? "Weather resolved using district coordinates."
                  : "Weather resolved using village coordinates."}
              </p>

              <small>
                Updated: {weather.current.time || "Not available"}
              </small>
            </div>

            <span className="weather-live-label">
              <span className="weather-live-dot" />
              Live API data
            </span>
          </div>

          {/* Current conditions */}

          <div className="weather-current-card">

            <div className="weather-main-condition">

              <span className="weather-main-icon">
                {weatherIcon(weather.current.weather_code)}
              </span>

              <div>
                <span className="weather-condition">
                  {weather.current.condition}
                </span>

                <h3>
                  {weather.current.temperature_c !== null
                    ? `${weather.current.temperature_c}°C`
                    : "—"}
                </h3>

                <p>
                  Feels like{" "}
                  {weather.current.apparent_temperature_c ?? "—"}°C
                </p>
              </div>

            </div>

            <div className="weather-metrics-grid">

              <div className="weather-metric">
                <span>💧 Humidity</span>
                <strong>
                  {weather.current.humidity_percent ?? "—"}%
                </strong>
              </div>

              <div className="weather-metric">
                <span>🌧️ Precipitation</span>
                <strong>
                  {weather.current.precipitation_mm ?? "—"} mm
                </strong>
              </div>

              <div className="weather-metric">
                <span>🌬️ Wind Speed</span>
                <strong>
                  {weather.current.wind_speed_kmh ?? "—"} km/h
                </strong>
              </div>

              <div className="weather-metric">
                <span>🌦️ Rain</span>
                <strong>
                  {weather.current.rain_mm ?? "—"} mm
                </strong>
              </div>

            </div>

          </div>

          {/* Five-day forecast */}

          <div className="weather-forecast-section">

            <h3>📅 Five-Day Weather Forecast</h3>

            <div className="weather-forecast-grid">

              {weather.daily_forecast.map((day) => (

                <div
                  className="weather-forecast-card"
                  key={day.date}
                >

                  <span className="forecast-date">
                    {formatDate(day.date)}
                  </span>

                  <span className="forecast-icon">
                    {weatherIcon(day.weather_code)}
                  </span>

                  <strong>{day.condition}</strong>

                  <div className="forecast-temperature">
                    <span>
                      {day.temperature_max_c ?? "—"}°
                    </span>

                    <span>
                      {day.temperature_min_c ?? "—"}°
                    </span>
                  </div>

                  <span className="forecast-rain">
                    🌧️ {day.precipitation_mm ?? "—"} mm
                  </span>

                  <span className="forecast-probability">
                    Rain chance:{" "}
                    {day.precipitation_probability_percent ?? "—"}%
                  </span>

                </div>

              ))}

            </div>

          </div>

          <div className="weather-attribution">
            Weather information provided by{" "}
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open-Meteo
            </a>
            . {weather.attribution}
          </div>
        </>
      )}

    </section>
  );
}

export default WeatherDashboard;
