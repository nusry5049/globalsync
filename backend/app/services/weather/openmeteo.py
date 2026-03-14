import httpx
from typing import Dict, Any

async def fetch_openmeteo_data(location_query: str) -> Dict[str, Any]:
    # Open-Meteo is free and doesn't require a key
    # We first need to geocode. For simplicity, we'll try to find lat/lon in the query if it's "lat,lon"
    # Otherwise, we'll use a public geocoding API or skip for now.
    # Let's assume most queries are city names, so we'll use a quick geocode.
    
    try:
        # 1. Geocode
        geo_url = f"https://geocoding-api.open-meteo.com/v1/search?name={location_query}&count=1&language=en&format=json"
        async with httpx.AsyncClient() as client:
            geo_res = await client.get(geo_url)
            geo_data = geo_res.json()
            if not geo_data.get("results"):
                return {"error": "Geocoding failed"}
            
            lat = geo_data["results"][0]["latitude"]
            lon = geo_data["results"][0]["longitude"]
            
            # 2. Fetch Weather
            weather_url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&hourly=temperature_2m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto"
            weather_res = await client.get(weather_url)
            data = weather_res.json()
            
            return {
                "source_name": "Open-Meteo",
                "temperature_c": data["current"]["temperature_2m"],
                "humidity_percent": data["current"]["relative_humidity_2m"],
                "wind_speed_kph": data["current"]["wind_speed_10m"],
                "confidence_weight": 0.92,
                "hourly": data["hourly"],
                "daily": data["daily"],
                "location_info": geo_data["results"][0]
            }
    except Exception as e:
        return {"error": str(e)}
