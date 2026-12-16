
import logging
import re
import unicodedata

import httpx
from fastapi import HTTPException


logger = logging.getLogger(__name__)

GEOCODING_URL = (
    "https://geocoding-api.open-meteo.com/v1/search"
)

FORECAST_URL = (
    "https://api.open-meteo.com/v1/forecast"
)


def normalize(value):
    value = unicodedata.normalize("NFKD", str(value or ""))
    value = "".join(
        char for char in value
        if not unicodedata.combining(char)
    )
    return re.sub(r"[^a-z0-9]", "", value.lower())


def get_weather_description(code):
    descriptions = {
        0: "Clear sky",
        1: "Mainly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Depositing rime fog",
        51: "Light drizzle",
        53: "Moderate drizzle",
        55: "Dense drizzle",
        56: "Freezing drizzle",
        57: "Heavy freezing drizzle",
        61: "Slight rain",
        63: "Moderate rain",
        65: "Heavy rain",
        66: "Freezing rain",
        67: "Heavy freezing rain",
        71: "Slight snowfall",
        73: "Moderate snowfall",
        75: "Heavy snowfall",
        77: "Snow grains",
        80: "Slight rain showers",
        81: "Moderate rain showers",
        82: "Violent rain showers",
        85: "Slight snow showers",
        86: "Heavy snow showers",
        95: "Thunderstorm",
        96: "Thunderstorm with slight hail",
        99: "Thunderstorm with heavy hail",
    }

    if code is None:
        return "Unknown"

    return descriptions.get(int(code), "Unknown weather condition")


def get_daily_value(values, index):
    if not isinstance(values, list):
        return None

    if index >= len(values):
        return None

    return values[index]


def select_location(results, village, district, state):
    state_key = normalize(state)
    district_key = normalize(district)
    village_key = normalize(village)

    candidates = []

    for item in results:
        admin1_key = normalize(item.get("admin1"))
        admin2_key = normalize(item.get("admin2"))

        # Do not select a result from another state.
        if admin1_key and admin1_key != state_key:
            continue

        score = 0

        if normalize(item.get("name")) == village_key:
            score += 10

        if admin1_key == state_key:
            score += 8

        if admin2_key == district_key:
            score += 8

        candidates.append((score, item))

    if not candidates:
        return None

    candidates.sort(
        key=lambda candidate: candidate[0],
        reverse=True
    )

    return candidates[0][1]


async def get_weather_for_location(
    village: str,
    district: str,
    state: str
):
    village = village.strip()
    district = district.strip()
    state = state.strip()

    if not village or not district or not state:
        raise HTTPException(
            status_code=422,
            detail="Village, district and state are required."
        )

    timeout = httpx.Timeout(15.0, connect=5.0)

    try:
        async with httpx.AsyncClient(timeout=timeout) as client:

            # 1. Resolve the village to geographic coordinates.
            geo_response = await client.get(
                GEOCODING_URL,
                params={
                    "name": f"{village}, {state}",
                    "count": 10,
                    "language": "en",
                    "countryCode": "IN",
                    "format": "json",
                }
            )

            geo_response.raise_for_status()

            geo_data = geo_response.json()

            locations = geo_data.get("results") or []

            selected = select_location(
                locations,
                village,
                district,
                state
            )

            resolution_level = "village"

            # 2. If village is unavailable, use district coordinates.
            if selected is None:

                fallback_response = await client.get(
                    GEOCODING_URL,
                    params={
                        "name": f"{district}, {state}",
                        "count": 10,
                        "language": "en",
                        "countryCode": "IN",
                        "format": "json",
                    }
                )

                fallback_response.raise_for_status()

                fallback_data = fallback_response.json()

                fallback_locations = (
                    fallback_data.get("results") or []
                )

                selected = select_location(
                    fallback_locations,
                    district,
                    district,
                    state
                )

                resolution_level = "district"

            if selected is None:
                raise HTTPException(
                    status_code=404,
                    detail=(
                        "Unable to locate this village or district. "
                        "Please check the entered location."
                    )
                )

            latitude = selected["latitude"]
            longitude = selected["longitude"]

            # 3. Retrieve current weather and a five-day forecast.
            weather_response = await client.get(
                FORECAST_URL,
                params={
                    "latitude": latitude,
                    "longitude": longitude,

                    "current": (
                        "temperature_2m,"
                        "relative_humidity_2m,"
                        "apparent_temperature,"
                        "is_day,"
                        "precipitation,"
                        "rain,"
                        "showers,"
                        "weather_code,"
                        "wind_speed_10m"
                    ),

                    "daily": (
                        "weather_code,"
                        "temperature_2m_max,"
                        "temperature_2m_min,"
                        "precipitation_sum,"
                        "precipitation_probability_max,"
                        "wind_speed_10m_max"
                    ),

                    "forecast_days": 5,
                    "timezone": "auto",
                    "temperature_unit": "celsius",
                    "wind_speed_unit": "kmh",
                    "precipitation_unit": "mm",
                }
            )

            weather_response.raise_for_status()

            weather_data = weather_response.json()

            current = weather_data.get("current") or {}
            daily = weather_data.get("daily") or {}

            weather_code = current.get("weather_code")

            if not current or not daily:
                raise HTTPException(
                    status_code=502,
                    detail="Weather provider returned incomplete data."
                )

            # 4. Format forecast.
            forecast = []

            dates = daily.get("time") or []

            for index, date in enumerate(dates):

                code = get_daily_value(
                    daily.get("weather_code"), index
                )

                forecast.append({
                    "date": date,
                    "weather_code": code,
                    "condition": get_weather_description(code),

                    "temperature_max_c": get_daily_value(
                        daily.get("temperature_2m_max"), index
                    ),

                    "temperature_min_c": get_daily_value(
                        daily.get("temperature_2m_min"), index
                    ),

                    "precipitation_mm": get_daily_value(
                        daily.get("precipitation_sum"), index
                    ),

                    "precipitation_probability_percent": get_daily_value(
                        daily.get("precipitation_probability_max"), index
                    ),

                    "wind_speed_max_kmh": get_daily_value(
                        daily.get("wind_speed_10m_max"), index
                    ),
                })

            # 5. Return a structured response to React.
            return {
                "success": True,
                "source": "Open-Meteo",

                "requested_location": {
                    "village": village,
                    "district": district,
                    "state": state,
                },

                "resolved_location": {
                    "name": selected.get("name"),
                    "district": selected.get("admin2") or district,
                    "state": selected.get("admin1") or state,
                    "country": selected.get("country", "India"),
                    "latitude": latitude,
                    "longitude": longitude,
                    "timezone": weather_data.get("timezone"),
                    "resolution_level": resolution_level,
                },

                "current": {
                    "time": current.get("time"),

                    "temperature_c": current.get(
                        "temperature_2m"
                    ),

                    "apparent_temperature_c": current.get(
                        "apparent_temperature"
                    ),

                    "humidity_percent": current.get(
                        "relative_humidity_2m"
                    ),

                    "precipitation_mm": current.get(
                        "precipitation"
                    ),

                    "rain_mm": current.get("rain"),
                    "showers_mm": current.get("showers"),

                    "wind_speed_kmh": current.get(
                        "wind_speed_10m"
                    ),

                    "weather_code": weather_code,

                    "condition": get_weather_description(
                        weather_code
                    ),

                    "is_day": current.get("is_day") == 1,
                },

                "daily_forecast": forecast,

                "attribution": (
                    "Weather data: Open-Meteo. "
                    "Location data: GeoNames."
                ),
            }

    except HTTPException:
        raise

    except httpx.TimeoutException as error:
        logger.exception("Weather API request timed out.")

        raise HTTPException(
            status_code=504,
            detail="Weather service timed out. Please try again."
        ) from error

    except httpx.HTTPError as error:
        logger.exception("External weather API request failed.")

        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve weather information."
        ) from error

    except (KeyError, TypeError, ValueError) as error:
        logger.exception("Invalid weather provider response.")

        raise HTTPException(
            status_code=502,
            detail="Weather provider returned invalid data."
        ) from error
