import httpx
import os
from typing import Dict, Any

async def get_latest_rates(base: str = "USD", symbols: str = "LKR,EUR,GBP,JPY") -> Dict[str, Any]:
    # Use a free API like ExchangeRate-API or fallback to mock
    api_key = os.getenv("EXCHANGERATE_API_KEY")
    if not api_key:
        return {
            "base": base,
            "date": "2026-03-13",
            "rates": {
                "LKR": 298.50,
                "EUR": 0.92,
                "GBP": 0.78,
                "JPY": 150.12
            }
        }
    
    url = f"https://v6.exchangerate-api.com/v6/{api_key}/latest/{base}"
    async with httpx.AsyncClient() as client:
        try:
            res = await client.get(url)
            data = res.json()
            if data.get("result") == "success":
                # Filter for requested symbols
                filtered_rates = {k: v for k, v in data["conversion_rates"].items() if k in symbols.split(",")}
                return {
                    "base": base,
                    "date": data.get("time_last_update_utc"),
                    "rates": filtered_rates
                }
        except:
            pass
        
    return {"error": "Currency service unavailable"}

async def get_currency_compare(base: str, target: str, amount: float = 1.0) -> Dict[str, Any]:
    rates = await get_latest_rates(base, target)
    if "rates" in rates and target in rates["rates"]:
        rate = rates["rates"][target]
        return {
            "base": base,
            "target": target,
            "amount": amount,
            "rate": rate,
            "converted": round(amount * rate, 2),
            "date": rates["date"]
        }
    return {"error": "Conversion failed"}
