
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export const getWeather = async (
  location,
  { signal } = {}
) => {

  const params = new URLSearchParams({
    village: location.village,
    district: location.district,
    state: location.state,
  });

  const response = await fetch(
    `${API_BASE_URL}/api/v1/weather?${params.toString()}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      signal,
    }
  );

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error(
      `Invalid weather response (HTTP ${response.status}).`
    );
  }

  if (!response.ok || data.success !== true) {
    const detail = data?.detail;

    throw new Error(
      typeof detail === "string"
        ? detail
        : `Weather request failed (${response.status}).`
    );
  }

  return data;
};
