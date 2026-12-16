const STORAGE_KEY = "cropwise_latest_recommendation_v1";

export function saveRecommendationState(payload) {
  if (typeof window === "undefined" || !window.sessionStorage) {
    return;
  }

  try {
    window.sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        form: payload.form,
        prediction: payload.prediction,
        savedAt: Date.now(),
      })
    );
  } catch (error) {
    console.warn("Unable to persist recommendation state:", error);
  }
}

export function loadRecommendationState() {
  if (typeof window === "undefined" || !window.sessionStorage) {
    return null;
  }

  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== "object" ||
      !parsed.form ||
      !parsed.prediction ||
      typeof parsed.prediction !== "object"
    ) {
      return null;
    }

    return parsed;
  } catch (error) {
    console.warn("Unable to read stored recommendation state:", error);
    return null;
  }
}

export function clearRecommendationState() {
  if (typeof window === "undefined" || !window.sessionStorage) {
    return;
  }

  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn("Unable to clear recommendation state:", error);
  }
}
