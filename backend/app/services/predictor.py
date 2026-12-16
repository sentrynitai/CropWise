
import logging

import pandas as pd
from fastapi import HTTPException

from app.schemas.crop import (
    CropInput,
    CropPredictionResponse
)

from app.services.model_loader import get_model


logger = logging.getLogger(__name__)


FEATURE_COLUMNS = [
    "N",
    "P",
    "K",
    "temperature",
    "humidity",
    "ph",
    "rainfall"
]


def generate_prediction(data: CropInput):

    model = get_model()

    if model is None:
        return CropPredictionResponse(
            success=True,
            message="ML model is not loaded.",
            status="model_pending",
            recommended_crop=None,
            top_recommendations=[]
        )

    try:

        # Convert frontend fields into model feature names.
        input_data = pd.DataFrame(
            [{
                "N": data.nitrogen,
                "P": data.phosphorus,
                "K": data.potassium,
                "temperature": data.temperature,
                "humidity": data.humidity,
                "ph": data.ph,
                "rainfall": data.rainfall
            }],
            columns=FEATURE_COLUMNS
        )

        # Obtain scores for all crop classes.
        probabilities = model.predict_proba(input_data)[0]

        crop_classes = model.classes_

        # Rank all crops from highest to lowest score.
        ranked_indices = sorted(
            range(len(probabilities)),
            key=lambda index: float(probabilities[index]),
            reverse=True
        )

        # Return only the top three.
        top_recommendations = []

        for index in ranked_indices[:3]:

            top_recommendations.append({
                "crop": str(crop_classes[index]),
                "model_score_percent": round(
                    float(probabilities[index]) * 100,
                    2
                )
            })

        if not top_recommendations:
            raise ValueError("No crop recommendations generated.")

        # The highest-ranked crop is the primary recommendation.
        recommended_crop = top_recommendations[0]["crop"]

        logger.info(
            "Top crop recommendations: %s",
            top_recommendations
        )

        return CropPredictionResponse(
            success=True,
            message="Top crop recommendations generated successfully.",
            status="predicted",
            recommended_crop=recommended_crop,
            top_recommendations=top_recommendations
        )

    except Exception as error:

        logger.exception("Crop prediction failed.")

        raise HTTPException(
            status_code=500,
            detail="Unable to generate crop recommendations."
        ) from error
