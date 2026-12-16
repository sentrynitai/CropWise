
from pydantic import BaseModel, Field, ConfigDict
from typing import Literal


# Farmer input validation
class CropInput(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        json_schema_extra={
            "example": {
                "nitrogen": 90,
                "phosphorus": 42,
                "potassium": 43,
                "temperature": 25.5,
                "humidity": 80,
                "ph": 6.5,
                "rainfall": 200
            }
        }
    )

    nitrogen: float = Field(
        ge=0,
        description="Nitrogen content in soil"
    )

    phosphorus: float = Field(
        ge=0,
        description="Phosphorus content in soil"
    )

    potassium: float = Field(
        ge=0,
        description="Potassium content in soil"
    )

    temperature: float = Field(
        description="Temperature in Celsius"
    )

    humidity: float = Field(
        ge=0,
        le=100,
        description="Humidity percentage"
    )

    ph: float = Field(
        ge=0,
        le=14,
        description="Soil pH value"
    )

    rainfall: float = Field(
        ge=0,
        description="Rainfall amount"
    )


# Individual crop recommendation
class CropRecommendation(BaseModel):

    crop: str

    model_score_percent: float = Field(
        ge=0,
        le=100,
        description="Crop prediction score in percentage"
    )


# API prediction response
class CropPredictionResponse(BaseModel):

    success: bool

    message: str

    status: Literal["model_pending", "predicted"]

    # Best recommended crop
    recommended_crop: str | None = None

    # Top three crop recommendations
    top_recommendations: list[CropRecommendation] = Field(
        default_factory=list
    )
