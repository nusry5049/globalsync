import pytest
from app.fusion import fuse_weather_data, WeatherSourceData, FusedWeatherData

def test_fuse_weather_data_basic():
    mock_data = [
        WeatherSourceData(
            source_name="OWM", temperature_c=20.0, humidity_percent=50, wind_speed_kph=10.0, confidence_weight=0.8
        ),
        WeatherSourceData(
            source_name="NOAA", temperature_c=22.0, humidity_percent=52, wind_speed_kph=12.0, confidence_weight=0.9
        )
    ]
    
    result = fuse_weather_data(mock_data)
    
    # Expected weighted temp = (20 * 0.8 + 22 * 0.9) / (0.8 + 0.9) = 35.8 / 1.7 = 21.06
    assert result.temperature_c == 21.06
    assert result.confidence_score == 0.85
    assert result.discrepancy_note == "Minor discrepancies detected among sources."

def test_fuse_weather_data_high_discrepancy():
    mock_data = [
        WeatherSourceData(
            source_name="OWM", temperature_c=15.0, humidity_percent=50, wind_speed_kph=10.0, confidence_weight=0.8
        ),
        WeatherSourceData(
            source_name="NOAA", temperature_c=22.0, humidity_percent=52, wind_speed_kph=12.0, confidence_weight=0.9
        )
    ]
    
    result = fuse_weather_data(mock_data)
    assert result.discrepancy_note and "High discrepancy" in result.discrepancy_note
