from fastapi.testclient import TestClient
from app.main import app

from app.services import predictor

client = TestClient(app)


def test_home():
    response = client.get("/")
    assert response.status_code == 200


def test_valid_crop_input():
    payload = {
        "nitrogen": 90,
        "phosphorus": 42,
        "potassium": 43,
        "temperature": 25.5,
        "humidity": 80,
        "ph": 6.5,
        "rainfall": 200
    }

    response = client.post("/api/v1/predict", json=payload)

    assert response.status_code == 200
    assert response.json()["success"] is True
    assert response.json()["status"] == "model_pending"
    assert response.json()["recommended_crop"] is None


def test_invalid_crop_input():
    payload = {
        "nitrogen": -10,
        "phosphorus": 42,
        "potassium": 43,
        "temperature": 25,
        "humidity": 150,
        "ph": 18,
        "rainfall": 200
    }

    response = client.post("/api/v1/predict", json=payload)

    assert response.status_code == 422

def test_cors_preflight():
    response = client.options(
        "/api/v1/predict",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type"
        }
    )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == (
        "http://localhost:5173"
    )

def test_health():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_missing_input_field():
    payload = {
        "nitrogen": 90,
        "phosphorus": 42,
        "potassium": 43,
        "temperature": 25.5,
        "humidity": 80,
        "ph": 6.5
    }

    response = client.post("/api/v1/predict", json=payload)

    assert response.status_code == 422

def test_invalid_data_type():
    payload = {
        "nitrogen": "invalid",
        "phosphorus": 42,
        "potassium": 43,
        "temperature": 25.5,
        "humidity": 80,
        "ph": 6.5,
        "rainfall": 200
    }

    response = client.post("/api/v1/predict", json=payload)

    assert response.status_code == 422

def test_model_status():
    response = client.get("/api/v1/model/status")

    assert response.status_code == 200
    assert response.json()["success"] is True
    assert response.json()["model_loaded"] is False
    assert response.json()["status"] == "pending"

def test_extra_field_rejected():

    payload = {
        "nitrogen": 90,
        "phosphorus": 42,
        "potassium": 43,
        "temperature": 25.5,
        "humidity": 80,
        "ph": 6.5,
        "rainfall": 200,
        "location": "West Bengal"
    }

    response = client.post(
        "/api/v1/predict",
        json=payload
    )

    assert response.status_code == 422


def test_predict_endpoint_with_mock_model(monkeypatch):

    class FakeModel:

        classes_ = ["rice", "maize", "jute"]

        def predict(self, data):
            assert len(data) == 1
            return ["rice"]

        def predict_proba(self, data):

            assert len(data) == 1

            return [[0.70, 0.20, 0.10]]

    # Replace the real model with a mock model.
    monkeypatch.setattr(
        predictor,
        "get_model",
        lambda: FakeModel()
    )

    payload = {
        "nitrogen": 90,
        "phosphorus": 42,
        "potassium": 43,
        "temperature": 25.5,
        "humidity": 80,
        "ph": 6.5,
        "rainfall": 200
    }

    response = client.post(
        "/api/v1/predict",
        json=payload
    )

    assert response.status_code == 200

    result = response.json()

    assert result["success"] is True
    assert result["status"] == "predicted"
    assert result["recommended_crop"] == "rice"

    assert len(result["top_recommendations"]) == 3

    assert result["top_recommendations"][0]["crop"] == "rice"
    assert result["top_recommendations"][0]["model_score_percent"] == 70.0

    assert result["top_recommendations"][1]["crop"] == "maize"
    assert result["top_recommendations"][1]["model_score_percent"] == 20.0

    assert result["top_recommendations"][2]["crop"] == "jute"
    assert result["top_recommendations"][2]["model_score_percent"] == 10.0


def test_standardized_validation_error():

    payload = {
        "nitrogen": -10,
        "phosphorus": 42,
        "potassium": 43,
        "temperature": 25,
        "humidity": 150,
        "ph": 18,
        "rainfall": 200
    }

    response = client.post(
        "/api/v1/predict",
        json=payload
    )

    assert response.status_code == 422

    result = response.json()

    assert result["success"] is False
    assert result["error"]["code"] == "VALIDATION_ERROR"
    assert isinstance(result["error"]["details"], list)


def test_standardized_not_found_error():

    response = client.get("/api/v1/unknown-endpoint")

    assert response.status_code == 404

    result = response.json()

    assert result["success"] is False
    assert result["error"]["code"] == "HTTP_ERROR"
