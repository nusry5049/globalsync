import os
import json
import asyncio
from datetime import datetime
from typing import List, Dict, Any

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlmodel import Session, select

from app.db import get_session, create_db_and_tables, WeatherCache
from app.services.weather import (
    fetch_owm_data,
    fetch_meteostat_data,
    fetch_noaa_data,
    fetch_weatherapi_data,
    fetch_openmeteo_data
)
from app.services.currency import get_latest_rates, get_currency_compare
from app.services.news import get_weather_news

app = FastAPI(title="Weather Fusion API")

# Configure CORS
origins = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://localhost:3001,http://localhost:3002").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    create_db_and_tables()

class WeatherResponse(BaseModel):
    location: str
    current_temp: float
    confidence_score: float
    sources_used: List[str]
    raw_data: List[Dict[str, Any]]
    hourly: List[Dict[str, Any]]
    daily: List[Dict[str, Any]]
    timestamp: str

def calculate_confidence(sources: List[Dict[str, Any]]) -> float:
    if not sources:
        return 0.0
    weights = [s.get("confidence_weight", 0.5) for s in sources]
    return round(sum(weights) / len(weights), 2)

@app.get("/api/weather/search")
async def search_weather(q: str, db: Session = Depends(get_session)):
    # Check cache
    cached = db.exec(select(WeatherCache).where(WeatherCache.location_name == q)).first()
    if cached and (datetime.now() - cached.updated_at).seconds < 1800:
        return json.loads(cached.data_json)

    # Fetch sources
    results = await asyncio.gather(
        fetch_owm_data(q),
        fetch_weatherapi_data(q),
        fetch_openmeteo_data(q),
        fetch_meteostat_data(q),
        fetch_noaa_data(q),
        return_exceptions=True
    )
    
    valid_sources = []
    for res in results:
        if isinstance(res, dict) and "source_name" in res:
            valid_sources.append(res)
    
    if not valid_sources:
        raise HTTPException(status_code=404, detail="No weather data found")

    # Fusion logic - Weighted average for temperature
    temps = [s["temperature_c"] for s in valid_sources]
    weights = [s.get("confidence_weight", 0.5) for s in valid_sources]
    total_weight = sum(weights)
    fused_temp = round(sum(t * w for t, w in zip(temps, weights)) / (total_weight or 1), 1)

    # Extract forecasts
    om = next((s for s in valid_sources if s["source_name"] == "Open-Meteo"), None)
    wapi = next((s for s in valid_sources if s["source_name"] == "WeatherAPI"), None)
    
    hourly = []
    if om and "hourly" in om:
        times = om["hourly"].get("time", [])
        temps_h = om["hourly"].get("temperature_2m", [])
        for t, temp in zip(times[:12], temps_h[:12]):
            hourly.append({"time": t.split("T")[1][:5], "temp": temp})
            
    daily = []
    if wapi and "forecast_days" in wapi:
        for day in wapi["forecast_days"]:
            try:
                date_str = day["date"]
                daily.append({
                    "date": date_str,
                    "day": datetime.strptime(date_str, "%Y-%m-%d").strftime("%a"),
                    "high": day["day"]["maxtemp_c"],
                    "low": day["day"]["mintemp_c"],
                    "condition": day["day"]["condition"]["text"]
                })
            except Exception:
                continue

    # Extract alerts
    alerts = []
    # Check OWM
    owm = next((s for s in valid_sources if s["source_name"] == "OpenWeatherMap"), None)
    if owm and "alerts" in owm:
        alerts.extend(owm["alerts"])
    
    # Simple alert generation if temp is extreme
    if fused_temp > 35:
        alerts.append({"event": "Extreme Heat", "description": "High temperatures detected in consensus metrics."})
    elif fused_temp < 0:
        alerts.append({"event": "Freezing Conditions", "description": "Consensus metrics indicate temperatures below freezing."})

    result = {
        "location": q,
        "current_temp": fused_temp,
        "confidence_score": calculate_confidence(valid_sources),
        "sources_used": [s["source_name"] for s in valid_sources],
        "raw_data": valid_sources,
        "hourly": hourly,
        "daily": daily,
        "alerts": alerts,
        "timestamp": datetime.now().isoformat()
    }

    # Update or add cache
    if cached:
        cached.data_json = json.dumps(result)
        cached.updated_at = datetime.now()
    else:
        new_cache = WeatherCache(location_name=q, data_json=json.dumps(result), updated_at=datetime.now())
        db.add(new_cache)
    
    try:
        db.commit()
    except Exception:
        db.rollback()

    return result

@app.get("/api/currency/latest")
async def currency_latest(base: str = "USD", symbols: str = "LKR,EUR,GBP,JPY"):
    return await get_latest_rates(base, symbols)

@app.get("/api/currency/compare")
async def currency_compare(base: str, target: str, amount: float = 1.0):
    return await get_currency_compare(base, target, amount)

@app.get("/api/news")
async def weather_news(topic: str = "weather", location: str = ""):
    return await get_weather_news(topic, location)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)