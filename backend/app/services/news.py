import httpx
import os
from typing import List, Dict, Any

async def get_weather_news(topic: str = "weather", location: str = "") -> Dict[str, Any]:
    api_key = os.getenv("GNEWS_API_KEY")
    query = f"{topic} {location}".strip()
    
    if not api_key:
        return {
            "enabled": False,
            "message": "GNews API key missing. Showing mock headlines.",
            "articles": [
                {
                    "title": f"Heavy rain expected in {location or 'your area'}",
                    "description": "Met office issues warning as storm approaches.",
                    "url": "https://example.com/news/1",
                    "source": "Weather Daily",
                    "publishedAt": "2026-03-13T10:00:00Z"
                },
                {
                    "title": "Global warming triggers unusual temperature spikes",
                    "description": "Experts explain why this month is the hottest on record.",
                    "url": "https://example.com/news/2",
                    "source": "Nature Watch",
                    "publishedAt": "2026-03-12T08:30:00Z"
                }
            ]
        }
    
    url = f"https://gnews.io/api/v4/search?q={query}&lang=en&max=5&apikey={api_key}"
    async with httpx.AsyncClient() as client:
        try:
            res = await client.get(url)
            data = res.json()
            return {
                "enabled": True,
                "articles": data.get("articles", [])
            }
        except:
            return {"error": "News service unavailable"}
