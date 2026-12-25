from pathlib import Path
import json
import hashlib
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel


DATA_FILE = Path(__file__).with_name("factoryiq_data.json")

app = FastAPI(
    title="FactoryIQ API",
    version="1.0.0",
    description="Python backend for the Nexgile FactoryIQ manufacturing portal.",
)

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
for origin in os.getenv("CORS_ORIGINS", "").split(","):
    if origin.strip():
        allowed_origins.append(origin.strip())

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(dict.fromkeys(allowed_origins)),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class DataPayload(BaseModel):
    items: list[dict]


class LoginPayload(BaseModel):
    identifier: str
    password: str


DEMO_PROFILE = {
    "name": "Pogaku Prudhvi",
    "role": "Customer - Supply Chain",
    "initials": "PP",
}

DEMO_IDENTIFIER = "Pogaku Prudhvi"
DEMO_PASSWORD_HASH = hashlib.sha256("Prudhvi@123".encode("utf-8")).hexdigest()


def read_data() -> dict:
    if not DATA_FILE.exists():
        return {}
    try:
        return json.loads(DATA_FILE.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=500, detail="Backend data file is invalid.") from exc


def write_data(data: dict) -> None:
    DATA_FILE.write_text(
        json.dumps(data, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok", "service": "FactoryIQ Python API"}


@app.get("/api/profile")
def profile() -> dict:
    return DEMO_PROFILE


@app.post("/api/login")
def login(payload: LoginPayload) -> dict:
    supplied_hash = hashlib.sha256(payload.password.strip().encode("utf-8")).hexdigest()
    if payload.identifier.strip().lower() != DEMO_IDENTIFIER.lower() or supplied_hash != DEMO_PASSWORD_HASH:
        raise HTTPException(status_code=401, detail="Invalid login name or password.")
    return {"authenticated": True, "profile": DEMO_PROFILE}


@app.get("/api/data/{collection}")
def get_collection(collection: str) -> dict:
    data = read_data()
    items = data.get(collection)
    if items is None:
        return {"items": []}
    return {"items": items}


@app.put("/api/data/{collection}")
def update_collection(collection: str, payload: DataPayload) -> dict:
    data = read_data()
    data[collection] = payload.items
    write_data(data)
    return {"items": payload.items}
