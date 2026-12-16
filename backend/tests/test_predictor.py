
import pytest
from fastapi import HTTPException

from app.schemas.crop import CropInput
from app.services import predictor


def sample_input():
    return CropInput(
        nitrogen=90,
        phosphorus=42,
        potassium=43,
        temperature=25.5,
        humidity=80,
        ph=6.5,
        rainfall=200
    )


def test_prediction_when_model_missing(monkeypatch):

    monkeypatch.setattr(
        predictor,
        "get_model",
        lambda: None
    )

    result = predictor.generate_prediction(sample_input())

    assert result.status == "model_pending"
    assert result.recommended_crop is None
    assert result.top_recommendations == []


def test_prediction_with_mock_model(monkeypatch):

    class FakeModel:

        classes_ = ["rice", "maize", "jute"]

        def predict(self, data):

            assert list(data.columns) == predictor.FEATURE_COLUMNS
            assert len(data) == 1

            return ["rice"]

        def predict_proba(self, data):

            assert list(data.columns) == predictor.FEATURE_COLUMNS
            assert len(data) == 1

            return [[0.70, 0.20, 0.10]]

    monkeypatch.setattr(
        predictor,
        "get_model",
        lambda: FakeModel()
    )

    result = predictor.generate_prediction(sample_input())

    assert result.success is True
    assert result.status == "predicted"
    assert result.recommended_crop == "rice"

    assert len(result.top_recommendations) == 3

    assert result.top_recommendations[0].crop == "rice"
    assert result.top_recommendations[0].model_score_percent == 70.0

    assert result.top_recommendations[1].crop == "maize"
    assert result.top_recommendations[1].model_score_percent == 20.0

    assert result.top_recommendations[2].crop == "jute"
    assert result.top_recommendations[2].model_score_percent == 10.0


def test_prediction_model_error(monkeypatch):

    class BrokenModel:

        def predict_proba(self, data):
            raise ValueError("Prediction failed")

    monkeypatch.setattr(
        predictor,
        "get_model",
        lambda: BrokenModel()
    )

    with pytest.raises(HTTPException) as error:

        predictor.generate_prediction(sample_input())

    assert error.value.status_code == 500
