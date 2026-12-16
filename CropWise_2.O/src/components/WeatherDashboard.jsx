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
  if (!date) return "—";
  const parsed = new Date(`${date}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return String(date);
  return parsed.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function normalizeWeatherPayload(data, fallbackLocation) {
  if (!data || typeof data !== "object") return null;

  // Support both current WeatherAPI schema and legacy Open-Meteo schema safely.
  const current = data.current && typeof data.current === "object" ? data.current : null;
  const resolved =
    data.resolved_location && typeof data.resolved_location === "object"
      ? data.resolved_location
      : null;

  const locationName =
    resolved?.name ||
    (typeof data.location === "string" && data.location.trim()) ||
    fallbackLocation.village ||
    fallbackLocation.district ||
    "Selected Location";

  const iconUrl =
    typeof data.icon === "string" && data.icon.trim()
      ? data.icon.startsWith("//")
        ? `https:${data.icon}`
        : data.icon
      : null;

  return {
    locationName,
    district: resolved?.district || fallbackLocation.district,
    state: resolved?.state || fallbackLocation.state,
    resolutionLevel: resolved?.resolution_level || null,
    updatedAt: current?.time || data.last_updated || "Not available",
    condition: current?.condition || data.condition || "Current Conditions",
    temperature: current?.temperature_c ?? data.temperature ?? null,
    apparentTemperature: current?.apparent_temperature_c ?? null,
    humidity: current?.humidity_percent ?? data.humidity ?? null,
    precipitation: current?.precipitation_mm ?? data.rainfall ?? null,
    windSpeed: current?.wind_speed_kmh ?? data.wind_speed ?? null,
    rain: current?.rain_mm ?? data.rainfall ?? null,
    weatherCode: current?.weather_code ?? null,
    iconUrl,
    source: data.source || "WeatherAPI",
    attribution: data.attribution || "",
    dailyForecast: Array.isArray(data.daily_forecast) ? data.daily_forecast : [],
  };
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
          { village, district, state },
          { signal: controller.signal }
        );

        if (!controller.signal.aborted) {
          const normalized = normalizeWeatherPayload(result, {
            village,
            district,
            state,
          });
          setWeather(normalized);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          console.error("CropWise weather error:", err);
          setError(err.message || "Unable to load weather information.");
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
          <p>Current weather conditions for your selected field location.</p>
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
                📍 {weather.locationName}
                {weather.district ? `, ${weather.district}` : ""}
                {weather.state ? `, ${weather.state}` : ""}
              </strong>

              {weather.resolutionLevel && (
                <p>
                  {weather.resolutionLevel === "district"
                    ? "Weather resolved using district coordinates."
                    : "Weather resolved using village coordinates."}
                </p>
              )}

              <small>Updated: {weather.updatedAt}</small>
            </div>

            <span className="weather-live-label">
              <span className="weather-live-dot" />
              Live API data ({weather.source})
            </span>
          </div>

          <div className="weather-current-card">
            <div className="weather-main-condition">
              {weather.iconUrl ? (
                <img
                  src={weather.iconUrl}
                  alt={weather.condition}
                  className="weather-main-icon-img"
                  width={56}
                  height={56}
                />
              ) : (
                <span className="weather-main-icon">
                  {weatherIcon(weather.weatherCode)}
                </span>
              )}

              <div>
                <span className="weather-condition">{weather.condition}</span>
                <h3>
                  {weather.temperature !== null
                    ? `${weather.temperature}°C`
                    : "—"}
                </h3>
                {weather.apparentTemperature !== null && (
                  <p>Feels like {weather.apparentTemperature}°C</p>
                )}
              </div>
            </div>

            <div className="weather-metrics-grid">
              <div className="weather-metric">
                <span>💧 Humidity</span>
                <strong>
                  {weather.humidity !== null ? `${weather.humidity}%` : "—"}
                </strong>
              </div>

              <div className="weather-metric">
                <span>🌧️ Precipitation</span>
                <strong>
                  {weather.precipitation !== null
                    ? `${weather.precipitation} mm`
                    : "—"}
                </strong>
              </div>

              <div className="weather-metric">
                <span>🌬️ Wind Speed</span>
                <strong>
                  {weather.windSpeed !== null
                    ? `${weather.windSpeed} km/h`
                    : "—"}
                </strong>
              </div>

              <div className="weather-metric">
                <span>🌦️ Rain</span>
                <strong>
                  {weather.rain !== null ? `${weather.rain} mm` : "—"}
                </strong>
              </div>
            </div>
          </div>

          {weather.dailyForecast.length > 0 && (
            <div className="weather-forecast-section">
              <h3>📅 Five-Day Weather Forecast</h3>
              <div className="weather-forecast-grid">
                {weather.dailyForecast.map((day, idx) => (
                  <div
                    className="weather-forecast-card"
                    key={day?.date || idx}
                  >
                    <span className="forecast-date">
                      {formatDate(day?.date)}
                    </span>
                    <span className="forecast-icon">
                      {weatherIcon(day?.weather_code)}
                    </span>
                    <strong>{day?.condition || "—"}</strong>
                    <div className="forecast-temperature">
                      <span>{day?.temperature_max_c ?? "—"}°</span>
                      <span>{day?.temperature_min_c ?? "—"}°</span>
                    </div>
                    <span className="forecast-rain">
                      🌧️ {day?.precipitation_mm ?? "—"} mm
                    </span>
                    <span className="forecast-probability">
                      Rain chance:{" "}
                      {day?.precipitation_probability_percent ?? "—"}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="weather-attribution">
            Weather information provided by {weather.source}.{" "}
            {weather.attribution}
          </div>
        </>
      )}
    </section>
  );
}

export default WeatherDashboard;
