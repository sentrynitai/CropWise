from app.core.config import MODEL_PATH

from pathlib import Path
import joblib
import logging

logger = logging.getLogger(__name__)

_model = None


def load_model():

    global _model

    if not MODEL_PATH.exists():
        logger.warning("ML model file not found. Model integration is pending.")
        _model = None
        return False

    try:
        _model = joblib.load(MODEL_PATH)

        logger.info("ML model loaded successfully!")

        return True

    except Exception:
        logger.exception("Failed to load ML model.")
        _model = None
        return False


def get_model():
    return _model


def get_model_status():

    if _model is not None:
        return {
            "success": True,
            "model_loaded": True,
            "status": "ready",
            "message": "ML model is loaded successfully."
        }

    return {
        "success": True,
        "model_loaded": False,
        "status": "pending",
        "message": "ML model integration is pending."
    }