import os
import httpx
from typing import Dict, Any

async def fetch_owm_data(location_query: str) -> Dict[str, Any]:
    api_key = os.getenv("OPENWEATHERMAP_API_KEY")
    if not api_key:
        return {
            "source_name": "OpenWeatherMap",
            "temperature_c": 20.0,
            "humidity_percent": 50.0,
            "wind_speed_kph": 10.0,
            "confidence_weight": 0.85
        }
    
    # Current Weather
    current_url = f"https://api.openweathermap.org/data/2.5/weather?q={location_query}&appid={api_key}&units=metric"
    # Forecast (5 day / 3 hour)
    forecast_url = f"https://api.openweathermap.org/data/2.5/forecast?q={location_query}&appid={api_key}&units=metric"
    
    async with httpx.AsyncClient() as client:
        try:
            current_res = await client.get(current_url)
            forecast_res = await client.get(forecast_url)
            
            if current_res.status_code != 200:
                # Return graceful error instead of crashing gather
                return {"source_name": "OpenWeatherMap", "error": f"OWM API error: {current_res.status_code}"}
            
            c_data = current_res.json()
            f_data = forecast_res.json() if forecast_res.status_code == 200 else {}
            
            forecast_list = f_data.get("list", [])
            return {
                "source_name": "OpenWeatherMap",
                "temperature_c": c_data.get("main", {}).get("temp", 0),
                "humidity_percent": c_data.get("main", {}).get("humidity", 0),
                "wind_speed_kph": c_data.get("wind", {}).get("speed", 0) * 3.6,
                "confidence_weight": 0.85,
                "raw_forecast": forecast_list[:8] # Next 24 hours
            }
        except Exception as e:
            return {"source_name": "OpenWeatherMap", "error": str(e)}
