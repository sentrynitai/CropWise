
import os
from pathlib import Path

import httpx
from dotenv import load_dotenv
from fastapi import HTTPException


# Load backend/.env regardless of the terminal's working directory
BACKEND_DIR = Path(__file__).resolve().parents[2]
ENV_FILE = BACKEND_DIR / ".env"

load_dotenv(ENV_FILE)

WEATHER_API_KEY = os.getenv("WEATHERAPI_KEY")

WEATHER_API_URL = (
    "https://api.weatherapi.com/v1/current.json"
)


async def get_weather(
    village: str,
    district: str,
    state: str = "West Bengal"
):
    if not WEATHER_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="WeatherAPI key is not configured."
        )

    location = f"{village}, {district}, {state}, India"

    params = {
        "key": WEATHER_API_KEY,
        "q": location,
        "aqi": "no"
    }

    try:
        async with httpx.AsyncClient(timeout=12.0) as client:

            response = await client.get(
                WEATHER_API_URL,
                params=params
            )

            response.raise_for_status()

            data = response.json()
            current = data["current"]

            return {
                "success": True,
                "location": data["location"]["name"],
                "temperature": current["temp_c"],
                "humidity": current["humidity"],
                "rainfall": current["precip_mm"],
                "wind_speed": current["wind_kph"],
                "condition": current["condition"]["text"],
                "icon": current["condition"]["icon"],
                "last_updated": current["last_updated"],
                "source": "WeatherAPI"
            }

    except httpx.TimeoutException as exc:
        raise HTTPException(
            status_code=504,
            detail="WeatherAPI request timed out."
        ) from exc

    except httpx.HTTPStatusError as exc:
        status = exc.response.status_code

        if status in (401, 403):
            detail = "WeatherAPI rejected the API key. Check your key and account."
            code = 502
        elif status == 400:
            detail = "WeatherAPI rejected the location. Check village and district."
            code = 422
        else:
            detail = f"WeatherAPI returned HTTP {status}."
            code = 502

        raise HTTPException(
            status_code=code,
            detail=detail
        ) from exc

    except (httpx.RequestError, KeyError, ValueError) as exc:
        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve weather data."
        ) from exc


async def get_weather_for_location(
    village: str,
    district: str,
    state: str = "West Bengal"
):
    return await get_weather(
        village=village,
        district=district,
        state=state
    )
