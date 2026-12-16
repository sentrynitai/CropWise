
import logging
import os
import time

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import (
    ALLOWED_ORIGINS,
    APP_NAME,
    APP_VERSION,
)

from app.core.logging_config import configure_logging
from app.core.exception_handlers import register_exception_handlers

from app.services.model_loader import load_model
from app.routes import prediction


# Configure application logging
configure_logging()

logger = logging.getLogger("smart_crop.api")


# Load the ML model once when FastAPI starts.
@asynccontextmanager
async def lifespan(app: FastAPI):

    model_loaded = load_model()

    if model_loaded:
        logger.info("ML model loaded successfully at startup.")
    else:
        logger.warning("ML model could not be loaded at startup.")

    yield

    logger.info("CropWise API shutting down.")


# Create FastAPI application
app = FastAPI(
    title=APP_NAME,
    description="AI-powered crop recommendation system",
    version=APP_VERSION,
    lifespan=lifespan,
)


# Production and development CORS configuration.
# Render's CORS_ORIGINS environment variable overrides
# the default origins from app.core.config.

environment_origins = os.getenv("CORS_ORIGINS")

if environment_origins:
    allowed_origins = [
        origin.strip().rstrip("/")
        for origin in environment_origins.split(",")
        if origin.strip()
    ]
else:
    allowed_origins = [
        origin.strip().rstrip("/")
        for origin in ALLOWED_ORIGINS
        if origin.strip()
    ]


app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=[
        "GET",
        "POST",
        "OPTIONS",
    ],
    allow_headers=["*"],
)


# Register standardized exception handlers.
register_exception_handlers(app)


# Request logging middleware.
@app.middleware("http")
async def log_requests(request, call_next):

    start_time = time.perf_counter()

    try:
        response = await call_next(request)

        duration = (
            time.perf_counter() - start_time
        ) * 1000

        logger.info(
            "%s %s | Status: %s | Duration: %.2f ms",
            request.method,
            request.url.path,
            response.status_code,
            duration,
        )

        return response

    except Exception:
        logger.exception(
            "Unexpected error: %s %s",
            request.method,
            request.url.path,
        )
        raise


# Root endpoint.
@app.get("/")
def home():

    return {
        "success": True,
        "message": "Smart Crop Recommendation API is running!",
        "version": APP_VERSION,
    }


# Production health check.
@app.get("/health")
def health():

    return {
        "success": True,
        "status": "healthy",
        "message": "CropWise API is running.",
    }


# Register prediction, model status and weather routes.
app.include_router(
    prediction.router,
    prefix="/api/v1",
    tags=["CropWise API"],
)
