from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from .scenarios import get_variant
from .schemas import VariantRequest, VariantResponse

app = FastAPI(title="Paso", docs_url=None, redoc_url=None, openapi_url=None)
app.post("/api/variant", response_model=VariantResponse)(get_variant)
app.mount("/", StaticFiles(directory=Path(__file__).resolve().parents[1] / "frontend", html=True))
