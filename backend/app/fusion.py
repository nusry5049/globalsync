# Data Fusion Engine for Weather Metrics
from pydantic import BaseModel
from typing import List, Dict, Optional

class WeatherSourceData(BaseModel):
    source_name: str
    temperature_c: float
    humidity_percent: float
    wind_speed_kph: float
    confidence_weight: float

class FusedWeatherData(BaseModel):
    temperature_c: float
    humidity_percent: float
    wind_speed_kph: float
    confidence_score: float
    sources_used: List[str]
    discrepancy_note: Optional[str] = None
    raw_data: List[WeatherSourceData]

def fuse_weather_data(source_data: List[WeatherSourceData]) -> FusedWeatherData:
    if not source_data:
        raise ValueError("No source data provided")
        
    weights = [s.confidence_weight for s in source_data]
    total_weight = sum(weights)
    
    fused_temp = sum(s.temperature_c * s.confidence_weight for s in source_data) / total_weight
    fused_humidity = sum(s.humidity_percent * s.confidence_weight for s in source_data) / total_weight
    fused_wind = sum(s.wind_speed_kph * s.confidence_weight for s in source_data) / total_weight
    
    return FusedWeatherData(
        temperature_c=round(fused_temp, 1),
        humidity_percent=round(fused_humidity, 1),
        wind_speed_kph=round(fused_wind, 1),
        confidence_score=round(sum(weights)/len(weights), 2),
        sources_used=[s.source_name for s in source_data],
        raw_data=source_data
    )
