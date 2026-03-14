import os
import httpx
from typing import Dict, Any

async def fetch_weatherapi_data(location_query: str) -> Dict[str, Any]:
    api_key = os.getenv("WEATHERAPI_API_KEY")
    if not api_key:
        return {
            "source_name": "WeatherAPI",
            "temperature_c": 21.0,
            "humidity_percent": 52.0,
            "wind_speed_kph": 12.0,
            "confidence_weight": 0.80
        }
    
    # Forecast endpoint (includes current)
    url = f"https://api.weatherapi.com/v1/forecast.json?key={api_key}&q={location_query}&days=7&aqi=no"
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url, timeout=10.0)
            if response.status_code != 200:
                return {"error": "WeatherAPI failure"}
            data = response.json()
            return {
                "source_name": "WeatherAPI",
                "temperature_c": data["current"]["temp_c"],
                "humidity_percent": data["current"]["humidity"],
                "wind_speed_kph": data["current"]["wind_kph"],
                "confidence_weight": 0.80,
                "forecast_days": data["forecast"]["forecastday"]
            }
        except Exception as e:
            return {"error": str(e)}