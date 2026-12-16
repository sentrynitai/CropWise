
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export const getCropRecommendations = async (formData) => {
  // Send only the seven fields accepted by CropInput.
  const payload = {
    nitrogen: Number(formData.nitrogen),
    phosphorus: Number(formData.phosphorus),
    potassium: Number(formData.potassium),
    temperature: Number(formData.temperature),
    humidity: Number(formData.humidity),
    ph: Number(formData.ph),
    rainfall: Number(formData.rainfall),
  };

  const response = await fetch(
    `${API_BASE_URL}/api/v1/predict`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error(
      `Invalid response from backend (HTTP ${response.status}).`
    );
  }

  // Handle HTTP and validation errors.
  if (!response.ok) {
    const detail = data?.detail;

    const validationMessage = Array.isArray(detail)
      ? detail
          .map(
            (error) =>
              `${error.loc?.at(-1) || "Field"}: ${error.msg}`
          )
          .join(", ")
      : typeof detail === "string"
        ? detail
        : "";

    throw new Error(
      validationMessage ||
      data?.message ||
      `API request failed with status ${response.status}.`
    );
  }

  if (data.success !== true) {
    throw new Error(
      data.message || "Crop prediction failed."
    );
  }

  return data;
};
