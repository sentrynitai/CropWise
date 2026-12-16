import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { getCropRecommendations } from "../services/cropService";
import {
  clearRecommendationState,
  saveRecommendationState,
} from "../utils/recommendationStorage";

const initialForm = {
  state: "West Bengal",
  district: "",
  village: "",
  nitrogen: "",
  phosphorus: "",
  potassium: "",
  temperature: "",
  humidity: "",
  ph: "",
  rainfall: "",
};

const districts = {
  "West Bengal": [
    "Kolkata",
    "Howrah",
    "Hooghly",
    "Nadia",
    "Murshidabad",
    "Darjeeling",
    "Jalpaiguri",
    "Cooch Behar",
    "Malda",
    "North 24 Parganas",
    "South 24 Parganas",
    "Purba Bardhaman",
    "Paschim Bardhaman",
    "Birbhum",
    "Bankura",
    "Purulia",
    "Uttar Dinajpur",
    "Dakshin Dinajpur",
    "Alipurduar",
    "Kalimpong",
    "Purba Medinipur",
    "Paschim Medinipur",
    "Jhargram",
  ],
  Bihar: ["Patna", "Gaya", "Muzaffarpur", "Bhagalpur"],
  Odisha: ["Bhubaneswar", "Cuttack", "Puri", "Balasore"],
  Jharkhand: ["Ranchi", "Dhanbad", "Bokaro", "Deoghar"],
  Assam: ["Guwahati", "Dibrugarh", "Jorhat", "Silchar"],
};

// Validation limits follow the CropInput Pydantic schema in the backend.
// Temperature has no minimum because the backend accepts negative values.
const fields = [
  { name: "nitrogen", label: "Nitrogen (N)", unit: "mg/kg", min: 0 },
  { name: "phosphorus", label: "Phosphorus (P)", unit: "mg/kg", min: 0 },
  { name: "potassium", label: "Potassium (K)", unit: "mg/kg", min: 0 },
  { name: "temperature", label: "Temperature", unit: "°C" },
  { name: "humidity", label: "Humidity", unit: "%", min: 0, max: 100 },
  { name: "ph", label: "Soil pH", unit: "pH", min: 0, max: 14 },
  { name: "rainfall", label: "Rainfall", unit: "mm", min: 0 },
];

function DashboardPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "state" ? { district: "" } : {}),
    }));

    if (errorMessage) {
      setErrorMessage("");
    }
  };

  const validateForm = () => {
    if (!form.state || !form.district || !form.village.trim()) {
      return "Please complete your state, district and village details.";
    }

    for (const field of fields) {
      const value = String(form[field.name] ?? "");
      const numericValue = Number(value);

      if (value.trim() === "" || !Number.isFinite(numericValue)) {
        return `Please enter a valid value for ${field.label}.`;
      }

      if (field.min !== undefined && numericValue < field.min) {
        return `${field.label} must be greater than or equal to ${field.min}.`;
      }

      if (field.max !== undefined && numericValue > field.max) {
        return `${field.label} must be less than or equal to ${field.max}.`;
      }
    }

    return "";
  };

  const submitPrediction = async () => {
    if (isLoading) return;

    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setErrorMessage("");

    try {
      setIsLoading(true);

      // The API service sends only the seven numeric fields accepted by
      // the backend CropInput schema. Location stays in the frontend.
      const result = await getCropRecommendations(form);

      if (!result || typeof result !== "object") {
        throw new Error("The backend returned an invalid response.");
      }

      if (!result.success) {
        throw new Error(
          result.message || "Crop prediction was unsuccessful."
        );
      }

      if (!["predicted", "model_pending"].includes(result.status)) {
        throw new Error(
          "The backend returned an unknown prediction status."
        );
      }

      const payload = { form: { ...form }, prediction: result };
      saveRecommendationState(payload);
      navigate("/results", { state: payload });
    } catch (error) {
      console.error("CropWise prediction error:", error);

      setErrorMessage(
        error?.message ||
          "Unable to get crop recommendations. Please check the backend and try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitPrediction();
  };

  const handleReset = () => {
    setForm(initialForm);
    setErrorMessage("");
    clearRecommendationState();
  };

  return (
    <div className="app-container">
      <Sidebar />

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>CropWise Dashboard</h2>
            <p>Smart Crop Recommendation System</p>
          </div>

          <span className="user-badge">Farmer</span>
        </header>

        <section className="hero-section" id="home">
          <span className="hero-tag">SMART AGRICULTURE</span>

          <h1>Grow Smarter with CropWise</h1>

          <p>
            Discover suitable crops using your location, soil conditions and
            climate information.
          </p>
        </section>

        <section className="form-section" id="analysis">
          <div className="section-heading">
            <div>
              <h2>Field Information</h2>
              <p>Enter your location, soil and climate details.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <h3 className="form-subheading">📍 Farmer Location</h3>

            <div className="input-grid">
              <div className="input-group">
                <label htmlFor="state">State</label>

                <select
                  id="state"
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  disabled={isLoading}
                  required
                >
                  {Object.keys(districts).map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label htmlFor="district">District</label>

                <select
                  id="district"
                  name="district"
                  value={form.district}
                  onChange={handleChange}
                  disabled={isLoading}
                  required
                >
                  <option value="">Select District</option>

                  {(districts[form.state] || []).map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label htmlFor="village">Village / Town</label>

                <input
                  id="village"
                  type="text"
                  name="village"
                  placeholder="Enter village or town"
                  value={form.village}
                  onChange={handleChange}
                  disabled={isLoading}
                  required
                />
              </div>
            </div>

            <h3 className="form-subheading">🌱 Soil & Climate Details</h3>

            <div className="input-grid">
              {fields.map((field) => (
                <div className="input-group" key={field.name}>
                  <label htmlFor={field.name}>{field.label}</label>

                  <div className="input-with-unit">
                    <input
                      id={field.name}
                      type="number"
                      step="any"
                      min={field.min}
                      max={field.max}
                      name={field.name}
                      placeholder={`Enter ${field.label}`}
                      value={form[field.name]}
                      onChange={handleChange}
                      disabled={isLoading}
                      required
                    />

                    <span>{field.unit}</span>
                  </div>
                </div>
              ))}
            </div>

            {errorMessage && (
              <div className="form-error-banner" role="alert">
                <div>
                  <strong>⚠️ Unable to submit</strong>
                  <p>{errorMessage}</p>
                </div>
                <button
                  type="button"
                  className="retry-inline-btn"
                  onClick={submitPrediction}
                  disabled={isLoading}
                >
                  Retry
                </button>
              </div>
            )}

            <div className="form-actions">
              <button
                type="submit"
                className="primary-btn"
                disabled={isLoading}
                style={{
                  opacity: isLoading ? 0.7 : 1,
                  cursor: isLoading ? "not-allowed" : "pointer",
                }}
              >
                {isLoading ? (
                  <span className="btn-loading-content">
                    <span className="spinner" aria-hidden="true" />
                    Analyzing your soil and climate conditions...
                  </span>
                ) : (
                  "Get Crop Recommendations →"
                )}
              </button>

              <button
                type="button"
                className="reset-btn"
                onClick={handleReset}
                disabled={isLoading}
              >
                Reset
              </button>
            </div>

            {isLoading && (
              <div
                className="loading-status-box"
                role="status"
                aria-live="polite"
              >
                <span className="spinner spinner-dark" aria-hidden="true" />
                <div>
                  <p className="loading-status-title">
                    Analyzing your soil and climate conditions...
                  </p>
                  <p className="loading-status-subtitle">
                    Please wait while the backend processes your field
                    information.
                  </p>
                </div>
              </div>
            )}
          </form>
        </section>
      </main>
    </div>
  );
}

export default DashboardPage;
