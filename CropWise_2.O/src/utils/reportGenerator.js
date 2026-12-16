import jsPDF from "jspdf";
import cropInfo from "../data/cropInfo";

const FIELD_DEFS = [
  { name: "nitrogen", label: "Nitrogen (N)", unit: "mg/kg" },
  { name: "phosphorus", label: "Phosphorus (P)", unit: "mg/kg" },
  { name: "potassium", label: "Potassium (K)", unit: "mg/kg" },
  { name: "temperature", label: "Temperature", unit: "°C" },
  { name: "humidity", label: "Humidity", unit: "%" },
  { name: "ph", label: "Soil pH", unit: "pH" },
  { name: "rainfall", label: "Rainfall", unit: "mm" },
];

/**
 * Generate and download a CropWise Agricultural Field Report PDF.
 * Throws an Error if prediction data is missing so callers can surface feedback.
 */
export function downloadCropReportPDF({ form = {}, prediction }) {
  if (!prediction || typeof prediction !== "object") {
    throw new Error("There is no prediction result to include in the report.");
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
      pdf.text("Agricultural Field Analysis Report", margin, 26);

      pdf.setFontSize(8);
      pdf.text(`Generated: ${new Date().toLocaleString()}`, margin, 34);

      y = 50;
    } else {
      pdf.setFillColor(23, 69, 47);
      pdf.rect(0, 0, pageWidth, 21, "F");

      pdf.setTextColor(255, 255, 255);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(11);
      pdf.text("CropWise | Field Analysis Report (continued)", margin, 14);

      y = 30;
    }
  };

  const ensureSpace = (height) => {
    if (y + height > pageHeight - 22) {
      pdf.addPage();
      drawHeader(true);
    }
  };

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

    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(fontSize);
    pdf.setTextColor(...color);

    const lines = pdf.splitTextToSize(content, contentWidth - indent);
    const lineHeight = fontSize * 0.48;
    const blockHeight = lines.length * lineHeight;

    ensureSpace(blockHeight + gapAfter);
    pdf.text(lines, margin + indent, y);
    y += blockHeight + gapAfter;
  };

  const addSection = (title) => {
    ensureSpace(16);
    pdf.setFillColor(233, 244, 236);
    pdf.roundedRect(margin, y - 5, contentWidth, 10, 2, 2, "F");

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(32, 92, 60);
    pdf.text(title, margin + 3, y + 1);
    y += 14;
  };

  drawHeader();

  addSection("1. FARMER AND FIELD DETAILS");
  addText(`State: ${form.state || "Not provided"}`, { bold: true });
  addText(`District: ${form.district || "Not provided"}`);
  addText(`Village / Town: ${form.village || "Not provided"}`);

  addSection("2. SOIL AND CLIMATE MEASUREMENTS");
  FIELD_DEFS.forEach((field) => {
    const val = form[field.name];
    addText(
      `${field.label}: ${val !== undefined && val !== "" ? `${val} ${field.unit}` : "Not provided"}`
    );
  });

  addSection("3. SOIL HEALTH AND CLIMATE SUMMARY");
  const phNumber = Number(form.ph);
  const phStatus = !Number.isFinite(phNumber)
    ? "Not available"
    : phNumber < 7
      ? "Acidic"
      : phNumber > 7
        ? "Alkaline"
        : "Neutral";

  addText(`Soil pH interpretation: ${phStatus}`);
  addText(
    "These values summarize submitted measurements and do not constitute a laboratory soil-health diagnosis.",
    { fontSize: 9, color: [110, 110, 110] }
  );

  addSection("4. MACHINE LEARNING CROP PREDICTION");
  addText(`Prediction status: ${prediction.status || "Unavailable"}`);
  addText(
    `Primary recommended crop: ${prediction.recommended_crop || "Not available"}`,
    { fontSize: 14, bold: true, color: [35, 120, 65], gapAfter: 7 }
  );

  const recommendations = Array.isArray(prediction.top_recommendations)
    ? prediction.top_recommendations.slice(0, 3)
    : [];

  if (recommendations.length === 0 && prediction.recommended_crop) {
    recommendations.push({
      crop: prediction.recommended_crop,
      model_score_percent: null,
    });
  }

  addText("TOP CROP RECOMMENDATIONS", { bold: true, color: [32, 92, 60] });
  if (recommendations.length > 0) {
    recommendations.forEach((item, index) => {
      const score = item?.model_score_percent;
      const scoreText =
        score !== null && score !== undefined && Number.isFinite(Number(score))
          ? `${Number(score).toFixed(2)}%`
          : "Not provided";

      addText(`${index + 1}. ${item?.crop || "Unknown"} | Model score: ${scoreText}`, {
        bold: true,
        indent: 3,
      });
    });
  } else {
    addText("No crop recommendations were returned.");
  }

  addText(
    "Model scores are ranking outputs and are not calibrated guarantees of crop suitability or harvest success.",
    { fontSize: 9, color: [110, 110, 110] }
  );

  addSection("5. CROP INFORMATION AND GROWING GUIDES");
  if (recommendations.length > 0) {
    recommendations.forEach((item, index) => {
      const cropKey = String(item?.crop || "").toLowerCase().trim();
      const guide = cropInfo[cropKey];
      const cropName = guide?.name || String(item?.crop || "Unknown crop");

      addText(`${index + 1}. ${cropName}`, {
        fontSize: 13,
        bold: true,
        color: [35, 120, 65],
        gapAfter: 5,
      });

      if (guide) {
        addText(`Category: ${guide.category || "Not specified"}`);
        addText(`Description: ${guide.description || "Not available"}`);
        addText(`Suitable soil: ${guide.soil || "Not available"}`);
        addText(`Soil pH guidance: ${guide.ph || "Not available"}`);
        addText(`Water requirements: ${guide.water || "Not available"}`);
        addText(`Growing season: ${guide.season || "Not available"}`);
        addText(`Farmer tip: ${guide.farmerTip || "Not available"}`, {
          color: [90, 90, 70],
        });

        if (Array.isArray(guide.sources) && guide.sources.length > 0) {
          addText("Agricultural reference sources:", {
            bold: true,
            color: [32, 92, 60],
          });
          guide.sources.forEach((source) => {
            addText(`${source.name}: ${source.url}`, {
              fontSize: 8,
              color: [55, 100, 75],
              indent: 3,
              gapAfter: 3,
            });
          });
        }
      } else {
        addText(
          "A verified growing guide for this crop has not yet been added to the CropWise knowledge base."
        );
      }

      y += 4;
    });
  } else {
    addText("No crop growing guides available for this response.");
  }

  addSection("6. REPORT INFORMATION");
  addText(`API message: ${prediction.message || "Not provided"}`);
  addText("Prediction algorithm: Random Forest Classifier");
  addText("Report generated by CropWise Smart Crop Recommendation System.");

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
    { bold: true, color: [145, 85, 35] }
  );

  const totalPages = pdf.internal.getNumberOfPages();
  for (let page = 1; page <= totalPages; page++) {
    pdf.setPage(page);
    pdf.setDrawColor(220, 230, 222);
    pdf.line(margin, pageHeight - 16, pageWidth - margin, pageHeight - 16);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(115, 125, 118);
    pdf.text("CropWise | Agricultural Field Report", margin, pageHeight - 9);
    pdf.text(`Page ${page} of ${totalPages}`, pageWidth - margin, pageHeight - 9, {
      align: "right",
    });
  }

  pdf.save("CropWise_Agricultural_Field_Report.pdf");
}
