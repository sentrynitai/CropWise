
from fastapi import APIRouter

from app.schemas.crop import (
    CropInput,
    CropPredictionResponse
)

from app.services.predictor import generate_prediction
from app.services.model_loader import get_model_status

from app.services.weather_service import (
    get_weather_for_location
)


router = APIRouter()


@router.get("/test")
def test_api():
    return {
        "success": True,
        "message": "Crop prediction API is working!"
    }


@router.post(
    "/predict",
    response_model=CropPredictionResponse
)
def predict_crop(data: CropInput):

    return generate_prediction(data)


@router.get("/model/status")
def model_status():

    return get_model_status()


@router.get("/weather")
async def weather(
    village: str,
    district: str,
    state: str = "West Bengal"
):

    return await get_weather_for_location(
        village=village,
        district=district,
        state=state
    )
