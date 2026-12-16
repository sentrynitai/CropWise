import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import CropDetails from "../components/CropDetails";
import ErrorBoundary from "../components/ErrorBoundary";
import Sidebar from "../components/Sidebar";
import SoilAnalytics from "../components/SoilAnalytics";
import WeatherDashboard from "../components/WeatherDashboard";
import { getCropRecommendations } from "../services/cropService";
import {
  clearRecommendationState,
  loadRecommendationState,
  saveRecommendationState,
} from "../utils/recommendationStorage";
import { downloadCropReportPDF } from "../utils/reportGenerator";

function formatCropName(crop) {
  if (!crop) return "";
  return String(crop)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function ResultsPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [resultData, setResultData] = useState(() => {
    const stateData = location.state;
    if (
      stateData &&
      typeof stateData === "object" &&
      stateData.form &&
      stateData.prediction
    ) {
      return stateData;
    }
    return loadRecommendationState();
  });

  const [retrying, setRetrying] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    const stateData = location.state;
    if (
      stateData &&
      typeof stateData === "object" &&
      stateData.form &&
      stateData.prediction
    ) {
      setResultData(stateData);
      saveRecommendationState(stateData);
    }
  }, [location.state]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (location.hash === "#analytics") {
        window.setTimeout(() => {
          document.getElementById("analytics")?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }, 80);
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    }
  }, [location.hash]);

  const handleBackToDashboard = () => {
    navigate("/");
  };

  const handleNewRecommendation = () => {
    clearRecommendationState();
    navigate("/");
  };

  const handleRetryPrediction = async () => {
    if (!resultData?.form || retrying) return;

    setActionError("");
    setRetrying(true);

    try {
      const freshPrediction = await getCropRecommendations(resultData.form);

      if (!freshPrediction || typeof freshPrediction !== "object") {
        throw new Error("The backend returned an invalid response.");
      }

      if (!freshPrediction.success) {
        throw new Error(
          freshPrediction.message || "Crop prediction was unsuccessful."
        );
      }

      if (!["predicted", "model_pending"].includes(freshPrediction.status)) {
        throw new Error("The backend returned an unknown prediction status.");
      }

      const updated = { form: resultData.form, prediction: freshPrediction };
      setResultData(updated);
      saveRecommendationState(updated);
    } catch (error) {
      console.error("CropWise retry prediction error:", error);
      setActionError(
        error?.message ||
          "Unable to retry prediction right now. Please try again."
      );
    } finally {
      setRetrying(false);
    }
  };

  const handleDownloadPDF = () => {
    setActionError("");
    try {
      downloadCropReportPDF({
        form: resultData?.form || {},
        prediction: resultData?.prediction,
      });
    } catch (error) {
      console.error("CropWise PDF generation error:", error);
      setActionError(
        error?.message || "Unable to generate PDF report right now."
      );
    }
  };

  // Empty / direct-access state without valid recommendation data
  if (!resultData || !resultData.prediction || !resultData.form) {
    return (
      <div className="app-container">
        <Sidebar />

        <main className="main-content">
          <header className="topbar">
            <div>
              <h2>CropWise Recommendation Results</h2>
              <p>Smart Crop Recommendation System</p>
            </div>
            <button
              type="button"
              className="back-dashboard-btn"
              onClick={handleBackToDashboard}
            >
              ← Back to Dashboard
            </button>
          </header>

          <section className="results-empty-state" role="status">
            <span className="results-empty-icon">🌾</span>
            <h2>No Recommendation Data Available</h2>
            <p>
              Please enter your field location, soil nutrients, and climate
              measurements on the dashboard to generate a crop recommendation.
            </p>
            <button
              type="button"
              className="primary-btn"
              onClick={handleBackToDashboard}
            >
              ← Back to Dashboard
            </button>
          </section>
        </main>
      </div>
    );
  }

  const { form, prediction } = resultData;
  const isModelPending = prediction.status === "model_pending";
  const hasCropPrediction =
    prediction.status === "predicted" &&
    typeof prediction.recommended_crop === "string" &&
    prediction.recommended_crop.trim().length > 0;

  const topRecommendations = Array.isArray(prediction.top_recommendations)
    ? prediction.top_recommendations.slice(0, 3)
    : [];

  const primaryScore =
    topRecommendations.length > 0 &&
    Number.isFinite(Number(topRecommendations[0]?.model_score_percent))
      ? Number(topRecommendations[0].model_score_percent)
      : null;

  const locationLabel = [form.village, form.district, form.state]
    .filter((part) => typeof part === "string" && part.trim().length > 0)
    .join(", ");

  return (
    <div className="app-container">
      <Sidebar />

      <main className="main-content">
        <header className="topbar results-topbar">
          <div>
            <span className="results-brand-pill">🌱 CropWise</span>
            <h2>Recommendation Results</h2>
            <p>
              {locationLabel
                ? `Field location: ${locationLabel}`
                : "Smart Crop Recommendation System"}
            </p>
          </div>

          <div className="results-header-actions">
            <button
              type="button"
              className="back-dashboard-btn"
              onClick={handleBackToDashboard}
            >
              ← Back to Dashboard
            </button>
          </div>
        </header>

        {actionError && (
          <div className="form-error-banner" role="alert">
            <div>
              <strong>⚠️ Action Error</strong>
              <p>{actionError}</p>
            </div>
            <button
              type="button"
              className="retry-inline-btn"
              onClick={handleRetryPrediction}
              disabled={retrying}
            >
              {retrying ? "Retrying..." : "Retry Prediction"}
            </button>
          </div>
        )}

        <section className="results-section" id="results">
          <div className="section-heading">
            <div>
              <h2>
                {isModelPending
                  ? "Prediction Model Pending"
                  : "Recommended Crop & Analysis"}
              </h2>
              <p className="demo-notice">
                {hasCropPrediction
                  ? "Recommendation returned by the FastAPI prediction backend."
                  : isModelPending
                    ? "The backend is connected, but the machine learning model is not ready yet."
                    : "The backend responded without a crop recommendation."}
              </p>
            </div>
          </div>

          <div className="prediction-layout">
            {/* PRIMARY RECOMMENDED CROP CARD */}
            <div className="crop-card prediction-card">
              <span className="crop-rank">
                {hasCropPrediction
                  ? "Recommended Crop"
                  : isModelPending
                    ? "Model Status"
                    : "Prediction Status"}
              </span>

              <div className="crop-icon">
                {hasCropPrediction ? "🌾" : isModelPending ? "⏳" : "⚠️"}
              </div>

              <h3>
                {hasCropPrediction
                  ? formatCropName(prediction.recommended_crop)
                  : isModelPending
                    ? "Model Not Ready"
                    : "Prediction Unavailable"}
              </h3>

              <p>
                {prediction.message ||
                  (isModelPending
                    ? "The prediction model is not ready yet. Please return to the dashboard and try again later."
                    : "The API did not provide a recommendation message.")}
              </p>

              <div className="crop-details">
                <div>
                  <span>Prediction Status</span>
                  <strong>{prediction.status || "unknown"}</strong>
                </div>

                {primaryScore !== null ? (
                  <div>
                    <span>Model Confidence</span>
                    <strong>{primaryScore.toFixed(2)}%</strong>
                  </div>
                ) : (
                  <div>
                    <span>Recommendation</span>
                    <strong>
                      {hasCropPrediction ? "Available" : "Not available"}
                    </strong>
                  </div>
                )}
              </div>
            </div>

            {/* ADDITIONAL RECOMMENDATIONS (only when backend provides them) */}
            {topRecommendations.length > 0 ? (
              <div className="crop-card recommendations-card">
                <h3 className="recommendations-title">
                  🏆 Additional & Top Recommendations
                </h3>

                <ol className="crop-recommendation-list">
                  {topRecommendations.map((item, index) => {
                    const score = Number(item?.model_score_percent);

                    return (
                      <li
                        key={`${item?.crop || "crop"}-${index}`}
                        className="crop-recommendation-item"
                      >
                        <div className="crop-recommendation-info">
                          <strong>
                            {index + 1}. {formatCropName(item?.crop)}
                          </strong>

                          {index === 0 && (
                            <span className="best-crop-label">
                              Top ranked option
                            </span>
                          )}
                        </div>

                        <span className="crop-recommendation-score">
                          {Number.isFinite(score)
                            ? `${score.toFixed(2)}%`
                            : "N/A"}
                        </span>
                      </li>
                    );
                  })}
                </ol>

                <p className="recommendation-disclaimer">
                  Scores represent model ranking outputs, not guaranteed
                  agricultural suitability.
                </p>
              </div>
            ) : (
              <div className="crop-card recommendations-card">
                <h3 className="recommendations-title">
                  {isModelPending
                    ? "⏳ Model Pending"
                    : "ℹ️ Additional Recommendations"}
                </h3>
                <p className="recommendations-empty">
                  {isModelPending
                    ? "No crop predictions can be generated while the machine learning model is pending. You can retry prediction or return to the dashboard."
                    : "No additional crop recommendations were returned by the backend for this request."}
                </p>
                <div className="pending-actions">
                  <button
                    type="button"
                    className="primary-btn"
                    onClick={handleRetryPrediction}
                    disabled={retrying}
                  >
                    {retrying ? "Retrying..." : "↻ Retry Prediction"}
                  </button>
                  <button
                    type="button"
                    className="reset-btn"
                    onClick={handleBackToDashboard}
                  >
                    ← Back to Dashboard
                  </button>
                </div>
              </div>
            )}
          </div>

          {topRecommendations.length > 0 && (
            <ErrorBoundary>
              <CropDetails recommendations={topRecommendations} />
            </ErrorBoundary>
          )}

          {/* SOIL & CLIMATE SUMMARY */}
          <div className="soil-climate-cards">
            <div className="soil-summary">
              <h3>🧪 Soil Analysis</h3>
              <p>
                <strong>Nitrogen (N):</strong> {form.nitrogen ?? "—"} mg/kg
              </p>
              <p>
                <strong>Phosphorus (P):</strong> {form.phosphorus ?? "—"} mg/kg
              </p>
              <p>
                <strong>Potassium (K):</strong> {form.potassium ?? "—"} mg/kg
              </p>
              <p>
                <strong>Soil pH:</strong> {form.ph ?? "—"}
              </p>
            </div>

            <div className="soil-summary">
              <h3>🌤️ Climate & Location</h3>
              <p>
                <strong>Location:</strong> {locationLabel || "Not provided"}
              </p>
              <p>
                <strong>Temperature:</strong> {form.temperature ?? "—"} °C
              </p>
              <p>
                <strong>Humidity:</strong> {form.humidity ?? "—"}%
              </p>
              <p>
                <strong>Rainfall:</strong> {form.rainfall ?? "—"} mm
              </p>
            </div>
          </div>

          <ErrorBoundary>
            <SoilAnalytics form={form} />
          </ErrorBoundary>

          <ErrorBoundary>
            <WeatherDashboard
              location={{
                village: form.village,
                district: form.district,
                state: form.state,
              }}
            />
          </ErrorBoundary>

          {!isModelPending && (
            <div className="report-section">
              <div>
                <h3>Download Your Field Report</h3>
                <p>
                  Save your field information and the prediction response
                  returned by the CropWise API as a PDF document.
                </p>
              </div>

              <button
                type="button"
                className="download-btn"
                onClick={handleDownloadPDF}
              >
                ↓ Download PDF Report
              </button>
            </div>
          )}

          {/* NAVIGATION ACTIONS */}
          <div className="results-footer-actions">
            <button
              type="button"
              className="reset-btn"
              onClick={handleBackToDashboard}
            >
              ← Back to Dashboard
            </button>

            <button
              type="button"
              className="primary-btn"
              onClick={handleNewRecommendation}
            >
              Get Another Recommendation
            </button>

            <button
              type="button"
              className="retry-inline-btn"
              onClick={handleRetryPrediction}
              disabled={retrying}
            >
              {retrying ? "Retrying..." : "↻ Retry Prediction"}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default ResultsPage;
