import cropInfo from "./data/cropInfo";
import CropDetails from "./components/CropDetails";
import { useState } from "react";
import jsPDF from "jspdf";
import Sidebar from "./components/Sidebar";
import SoilAnalytics from "./components/SoilAnalytics";
import { getCropRecommendations } from "./services/cropService";
import "./App.css";

import WeatherDashboard from "./components/WeatherDashboard";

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

function App() {
  const [form, setForm] = useState(initialForm);
  const [showResults, setShowResults] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [prediction, setPrediction] = useState(null);

  const hasCropPrediction =
    prediction?.status === "predicted" &&
    typeof prediction?.recommended_crop === "string" &&
    prediction.recommended_crop.trim().length > 0;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "state" ? { district: "" } : {}),
    }));

    setShowResults(false);
    setPrediction(null);
    setErrorMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrorMessage("");
    setShowResults(false);
    setPrediction(null);

    if (!form.state || !form.district || !form.village.trim()) {
      setErrorMessage(
        "Please complete your state, district and village details."
      );
      return;
    }

    for (const field of fields) {
      const value = form[field.name];
      const numericValue = Number(value);

      if (value.trim() === "" || !Number.isFinite(numericValue)) {
        setErrorMessage(
          `Please enter a valid value for ${field.label}.`
        );
        return;
      }

      if (field.min !== undefined && numericValue < field.min) {
        setErrorMessage(
          `${field.label} must be greater than or equal to ${field.min}.`
        );
        return;
      }

      if (field.max !== undefined && numericValue > field.max) {
        setErrorMessage(
          `${field.label} must be less than or equal to ${field.max}.`
        );
        return;
      }
    }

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

      setPrediction(result);
      setShowResults(true);

      window.setTimeout(() => {
        document.getElementById("results")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    } catch (error) {
      console.error("CropWise error:", error);

      setErrorMessage(
        error.message ||
          "Unable to get crop recommendations. Please check the backend and try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setForm(initialForm);
    setShowResults(false);
    setErrorMessage("");
    setPrediction(null);
  };


const downloadPDF = () => {
  if (!prediction) {
    setErrorMessage(
      "There is no prediction result to include in the report."
    );
    return;
  }

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  const margin = 18;
  const contentWidth = pageWidth - margin * 2;

  let y = 50;

  pdf.setProperties({
    title: "CropWise Agricultural Field Report",
    subject: "Soil, climate and crop recommendation analysis",
    author: "CropWise Smart Agriculture System",
    keywords: "CropWise, soil analysis, crop recommendation",
  });

  // Report header
  const drawHeader = (continued = false) => {
    if (!continued) {
      pdf.setFillColor(23, 69, 47);
      pdf.rect(0, 0, pageWidth, 39, "F");

      pdf.setTextColor(255, 255, 255);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(21);
      pdf.text("CropWise", margin, 17);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(11);
      pdf.text(
        "Agricultural Field Analysis Report",
        margin,
        26
      );

      pdf.setFontSize(8);
      pdf.text(
        `Generated: ${new Date().toLocaleString()}`,
        margin,
        34
      );

      y = 50;
    } else {
      pdf.setFillColor(23, 69, 47);
      pdf.rect(0, 0, pageWidth, 21, "F");

      pdf.setTextColor(255, 255, 255);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(11);
      pdf.text(
        "CropWise | Field Analysis Report (continued)",
        margin,
        14
      );

      y = 30;
    }
  };

  // Automatic page management
  const ensureSpace = (height) => {
    if (y + height > pageHeight - 22) {
      pdf.addPage();
      drawHeader(true);
    }
  };

  // Add wrapped text safely
  const addText = (
    value,
    {
      fontSize = 10,
      bold = false,
      color = [55, 65, 60],
      indent = 0,
      gapAfter = 4,
    } = {}
  ) => {
    const content =
      value === null || value === undefined || value === ""
        ? "Not available"
        : String(value);

    pdf.setFont(
      "helvetica",
      bold ? "bold" : "normal"
    );

    pdf.setFontSize(fontSize);
    pdf.setTextColor(...color);

    const lines = pdf.splitTextToSize(
      content,
      contentWidth - indent
    );

    const lineHeight = fontSize * 0.48;
    const blockHeight = lines.length * lineHeight;

    ensureSpace(blockHeight + gapAfter);

    pdf.text(lines, margin + indent, y);

    y += blockHeight + gapAfter;
  };

  // Section headings
  const addSection = (title) => {
    ensureSpace(16);

    pdf.setFillColor(233, 244, 236);

    pdf.roundedRect(
      margin,
      y - 5,
      contentWidth,
      10,
      2,
      2,
      "F"
    );

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(32, 92, 60);

    pdf.text(title, margin + 3, y + 1);

    y += 14;
  };

  // Initial header
  drawHeader();

  // 1. Farmer details
  addSection("1. FARMER AND FIELD DETAILS");

  addText(`State: ${form.state}`, { bold: true });
  addText(`District: ${form.district}`);
  addText(`Village / Town: ${form.village}`);

  // 2. Soil and climate measurements
  addSection("2. SOIL AND CLIMATE MEASUREMENTS");

  fields.forEach((field) => {
    addText(
      `${field.label}: ${form[field.name]} ${field.unit}`
    );
  });

  // 3. Measurement analytics
  addSection("3. SOIL HEALTH AND CLIMATE SUMMARY");

  const npkMeasurements = [
    ["Nitrogen (N)", form.nitrogen, "mg/kg"],
    ["Phosphorus (P)", form.phosphorus, "mg/kg"],
    ["Potassium (K)", form.potassium, "mg/kg"],
  ];

  npkMeasurements.forEach(([label, value, unit]) => {
    addText(`${label}: ${value} ${unit}`);
  });

  const phNumber = Number(form.ph);

  const phStatus =
    !Number.isFinite(phNumber)
      ? "Not available"
      : phNumber < 7
        ? "Acidic"
        : phNumber > 7
          ? "Alkaline"
          : "Neutral";

  addText(`Soil pH interpretation: ${phStatus}`);

  addText(`Temperature: ${form.temperature} °C`);
  addText(`Humidity: ${form.humidity}%`);
  addText(`Rainfall: ${form.rainfall} mm`);

  addText(
    "These values summarize submitted measurements and do not constitute a laboratory soil-health diagnosis.",
    {
      fontSize: 9,
      color: [110, 110, 110],
    }
  );

  // 4. Prediction results
  addSection("4. MACHINE LEARNING CROP PREDICTION");

  addText(
    `Prediction status: ${prediction.status || "Unavailable"}`
  );

  addText(
    `Primary recommended crop: ${
      prediction.recommended_crop || "Not available"
    }`,
    {
      fontSize: 14,
      bold: true,
      color: [35, 120, 65],
      gapAfter: 7,
    }
  );

  // Get top three predictions
  const recommendations = Array.isArray(
    prediction.top_recommendations
  )
    ? prediction.top_recommendations.slice(0, 3)
    : [];

  if (
    recommendations.length === 0 &&
    prediction.recommended_crop
  ) {
    recommendations.push({
      crop: prediction.recommended_crop,
      model_score_percent: null,
    });
  }

  addText("TOP CROP RECOMMENDATIONS", {
    bold: true,
    color: [32, 92, 60],
  });

  if (recommendations.length > 0) {
    recommendations.forEach((item, index) => {
      const score = item.model_score_percent;

      const scoreText =
        score !== null &&
        score !== undefined &&
        Number.isFinite(Number(score))
          ? `${Number(score).toFixed(2)}%`
          : "Not provided";

      addText(
        `${index + 1}. ${item.crop} | Model score: ${scoreText}`,
        {
          bold: true,
          indent: 3,
        }
      );
    });
  } else {
    addText("No crop recommendations were returned.");
  }

  addText(
    "Model scores are ranking outputs and are not calibrated guarantees of crop suitability or harvest success.",
    {
      fontSize: 9,
      color: [110, 110, 110],
    }
  );

  // 5. Crop growing guides
  addSection("5. CROP INFORMATION AND GROWING GUIDES");

  if (recommendations.length > 0) {
    recommendations.forEach((item, index) => {
      const cropKey = String(item.crop || "")
        .toLowerCase()
        .trim();

      const guide = cropInfo[cropKey];

      const cropName =
        guide?.name ||
        String(item.crop || "Unknown crop");

      addText(
        `${index + 1}. ${cropName}`,
        {
          fontSize: 13,
          bold: true,
          color: [35, 120, 65],
          gapAfter: 5,
        }
      );

      if (guide) {
        addText(
          `Category: ${guide.category || "Not specified"}`
        );

        addText(
          `Description: ${guide.description || "Not available"}`
        );

        addText(
          `Suitable soil: ${guide.soil || "Not available"}`
        );

        addText(
          `Soil pH guidance: ${guide.ph || "Not available"}`
        );

        addText(
          `Water requirements: ${guide.water || "Not available"}`
        );

        addText(
          `Growing season: ${guide.season || "Not available"}`
        );

        addText(
          `Farmer tip: ${guide.farmerTip || "Not available"}`,
          {
            color: [90, 90, 70],
          }
        );

        if (
          Array.isArray(guide.sources) &&
          guide.sources.length > 0
        ) {
          addText("Agricultural reference sources:", {
            bold: true,
            color: [32, 92, 60],
          });

          guide.sources.forEach((source) => {
            addText(
              `${source.name}: ${source.url}`,
              {
                fontSize: 8,
                color: [55, 100, 75],
                indent: 3,
                gapAfter: 3,
              }
            );
          });
        }
      } else {
        addText(
          "A verified growing guide for this crop has not yet been added to the CropWise knowledge base."
        );
      }

      y += 4;
    });
  }

  // 6. API information
  addSection("6. REPORT INFORMATION");

  addText(
    `API message: ${prediction.message || "Not provided"}`
  );

  addText("Prediction algorithm: Random Forest Classifier");

  addText(
    "Report generated by CropWise Smart Crop Recommendation System."
  );

  // 7. Disclaimer
  addSection("7. AGRICULTURAL DISCLAIMER");

  addText(
    "This report is generated using farmer-entered field data, a trained machine learning model and the available CropWise crop-information database."
  );

  addText(
    "Machine learning rankings and model scores do not guarantee agricultural suitability, crop yield, profitability or harvest success."
  );

  addText(
    "Validate soil measurements using a laboratory soil test and consult local agricultural experts, Krishi Vigyan Kendra personnel or the relevant agricultural extension office before making cultivation decisions."
  );

  addText(
    "CropWise is a decision-support prototype and should not replace professional agricultural advice.",
    {
      bold: true,
      color: [145, 85, 35],
    }
  );

  // Footer and page numbers
  const totalPages = pdf.internal.getNumberOfPages();

  for (let page = 1; page <= totalPages; page++) {
    pdf.setPage(page);

    pdf.setDrawColor(220, 230, 222);

    pdf.line(
      margin,
      pageHeight - 16,
      pageWidth - margin,
      pageHeight - 16
    );

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(115, 125, 118);

    pdf.text(
      "CropWise | Agricultural Field Report",
      margin,
      pageHeight - 9
    );

    pdf.text(
      `Page ${page} of ${totalPages}`,
      pageWidth - margin,
      pageHeight - 9,
      { align: "right" }
    );
  }

  pdf.save("CropWise_Agricultural_Field_Report.pdf");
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
            Discover suitable crops using your location,
            soil conditions and climate information.
          </p>
        </section>

        <section className="form-section" id="analysis">
          <div className="section-heading">
            <div>
              <h2>Field Information</h2>
              <p>Enter your location, soil and climate details.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <h3 className="form-subheading">
              📍 Farmer Location
            </h3>

            <div className="input-grid">
              <div className="input-group">
                <label htmlFor="state">State</label>

                <select
                  id="state"
                  name="state"
                  value={form.state}
                  onChange={handleChange}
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
                  required
                />
              </div>
            </div>

            <h3 className="form-subheading">
              🌱 Soil & Climate Details
            </h3>

            <div className="input-grid">
              {fields.map((field) => (
                <div className="input-group" key={field.name}>
                  <label htmlFor={field.name}>
                    {field.label}
                  </label>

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
                      required
                    />

                    <span>{field.unit}</span>
                  </div>
                </div>
              ))}
            </div>

            {errorMessage && (
              <div
                role="alert"
                style={{
                  background: "#fff0f0",
                  color: "#b42318",
                  border: "1px solid #f5c2c0",
                  padding: "12px 16px",
                  borderRadius: "8px",
                  marginTop: "18px",
                  fontSize: "14px",
                }}
              >
                ⚠️ {errorMessage}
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
                {isLoading
                  ? "⏳ Analysing Your Field..."
                  : "Get Crop Recommendations →"}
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
                role="status"
                aria-live="polite"
                style={{
                  marginTop: "18px",
                  padding: "16px",
                  background: "#eff8f1",
                  borderRadius: "8px",
                  color: "#247443",
                  textAlign: "center",
                }}
              >
                <p style={{ margin: 0, fontWeight: "600" }}>
                  🌱 Analysing your soil and climate information...
                </p>

                <p style={{ margin: "6px 0 0", fontSize: "13px" }}>
                  Please wait while the backend processes your field information.
                </p>
              </div>
            )}
          </form>
        </section>

        {showResults && prediction && (
          <section className="results-section" id="results">
            <div className="section-heading">
              <div>
                <h2>Crop Recommendation Result</h2>

                <p>
                  Location: {form.village}, {form.district}, {form.state}
                </p>

                <p className="demo-notice">
                  {hasCropPrediction
                    ? "Recommendation returned by the backend prediction API."
                    : prediction.status === "model_pending"
                      ? "Backend connected. The machine learning model is currently pending."
                      : "The backend responded, but no crop name was returned."}
                </p>
              </div>
            </div>

          
<div className="prediction-layout">

  {/* LEFT COLUMN: MACHINE LEARNING PREDICTION */}
  <div className="crop-card prediction-card">

    <span className="crop-rank">
      {hasCropPrediction
        ? "Machine Learning Prediction"
        : "Prediction Status"}
    </span>

    <div className="crop-icon">
      {hasCropPrediction
        ? "🌾"
        : prediction.status === "model_pending"
          ? "⏳"
          : "⚠️"}
    </div>

    <h3>
      {hasCropPrediction
        ? prediction.recommended_crop
        : prediction.status === "model_pending"
          ? "Model Pending"
          : "Prediction Unavailable"}
    </h3>

    <p>
      {prediction.message ||
        (prediction.status === "model_pending"
          ? "The API is available, but the machine learning model is not ready yet."
          : "The API did not provide a recommendation message.")}
    </p>

    <div className="crop-details">
      <div>
        <span>API Status</span>
        <strong>{prediction.status}</strong>
      </div>

      <div>
        <span>Recommendation</span>
        <strong>
          {hasCropPrediction ? "Available" : "Not available"}
        </strong>
      </div>
    </div>

  </div>


  {/* RIGHT COLUMN: TOP 3 CROP RECOMMENDATIONS */}
  <div className="crop-card recommendations-card">

    <h3 className="recommendations-title">
      🏆 Top 3 Crop Recommendations
    </h3>

    {Array.isArray(prediction.top_recommendations) &&
    prediction.top_recommendations.length > 0 ? (

      <ol className="crop-recommendation-list">

        {prediction.top_recommendations
          .slice(0, 3)
          .map((item, index) => {

            const score = Number(item.model_score_percent);

            return (
              <li
                key={`${item.crop}-${index}`}
                className="crop-recommendation-item"
              >

                <div className="crop-recommendation-info">

                  <strong>
                    {index + 1}. {item.crop}
                  </strong>

                  {index === 0 && (
                    <span className="best-crop-label">
                      Best model-ranked option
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

    ) : (

      <p className="recommendations-empty">
        Top 3 crop recommendations are currently unavailable.
        Please check the prediction model response.
      </p>

    )}

    <p className="recommendation-disclaimer">
      Scores represent model outputs, not guaranteed
      agricultural suitability.
    </p>

  </div>

</div>

            <CropDetails
              recommendations={prediction.top_recommendations || []}
            />

            <div className="soil-summary">
              <h3>Field Summary</h3>

              <p>
                <strong>Location:</strong> {form.village}, {form.district},{" "}
                {form.state}
              </p>

              <p>
                <strong>Nitrogen:</strong> {form.nitrogen} mg/kg
              </p>

              <p>
                <strong>Phosphorus:</strong> {form.phosphorus} mg/kg
              </p>

              <p>
                <strong>Potassium:</strong> {form.potassium} mg/kg
              </p>

              <p>
                <strong>Soil pH:</strong> {form.ph}
              </p>

              <p>
                <strong>Temperature:</strong> {form.temperature} °C
              </p>

              <p>
                <strong>Humidity:</strong> {form.humidity}%
              </p>

              <p>
                <strong>Rainfall:</strong> {form.rainfall} mm
              </p>
            </div>

            <SoilAnalytics form={form} />

            <WeatherDashboard
              location={{
                village: form.village,
                district: form.district,
                state: form.state,
             }}
            />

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
                onClick={downloadPDF}
              >
                ↓ Download PDF Report
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
