import React, { useState } from "react";
import style from "./weather.module.css";

const Weather = () => {
    const [city, setCity] = useState("");
    const [weatherData, setWeatherData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const searchWeather = async () => {
        if (!city) return;
        
        try {
            setLoading(true);
            setError(null);
            
            // 1. Get Coordinates from City Name
            const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=en&format=json`);
            const geoData = await geoRes.json();
            
            if (!geoData.results || geoData.results.length === 0) {
                setError("City not found");
                setWeatherData(null);
                setLoading(false);
                return;
            }
            
            const location = geoData.results[0];
            
            // 2. Get Weather from Coordinates
            const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`);
            const weatherJson = await weatherRes.json();

            setWeatherData({
                name: location.name,
                temperature: weatherJson.current.temperature_2m,
                humidity: weatherJson.current.relative_humidity_2m,
                windspeed: weatherJson.current.wind_speed_10m,
                weatherCode: weatherJson.current.weather_code
            });
            
        } catch (err) {
            setError("Failed to fetch data");
            setWeatherData(null);
        } finally {
            setLoading(false);
        }
    };

    // Helper function to map WMO weather codes to emojis
    const getWeatherIcon = (code) => {
        if (code === undefined) return "☁️";
        if (code === 0) return "☀️"; // Clear
        if (code >= 1 && code <= 3) return "⛅"; // partly cloudy
        if (code === 45 || code === 48) return "🌫️"; // fog
        if (code >= 51 && code <= 67) return "🌧️"; // rain
        if (code >= 71 && code <= 77) return "❄️"; // snow
        if (code >= 80 && code <= 82) return "🌦️"; // showers
        if (code >= 95 && code <= 99) return "⛈️"; // thunderstorm
        return "☁️";
    };

    return (
        <div className={style.container}>
            <div className={style.search}>
                <input 
                    type="text" 
                    placeholder="Enter city name" 
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && searchWeather()}
                />
                <button className={style.searchBtn} onClick={searchWeather}>🔍</button>
            </div>
            
            {loading && <p>Loading...</p>}
            {error && <p style={{color: '#ffcccc', textShadow: '1px 1px 2px rgba(0,0,0,0.5)'}}>{error}</p>}

            {weatherData && !loading && !error && (
                <>
                    <div className={style.iconbox}>
                        <span style={{fontSize: '5rem', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.2))'}}>{getWeatherIcon(weatherData.weatherCode)}</span>
                    </div>
                    <p className={style.location}>{weatherData.name}</p>
                    <p className={style.temp}>{Math.round(weatherData.temperature)}°C</p>
                    <div className={style.spacer}></div>
                    <div className={style.bottom}>
                        <div className={style.infobox}>
                            <span style={{fontSize: '2rem'}}>💧</span>
                            <div>
                                <p className={style.infotext}>{weatherData.humidity}%</p>
                                <p className={style.infoLabel}>humidity</p>
                            </div>
                        </div>
                        <div className={style.infobox}>
                            <span style={{fontSize: '2rem'}}>💨</span>
                            <div>
                                <p className={style.infotext}>{weatherData.windspeed} km/h</p>
                                <p className={style.infoLabel}>Windspeed</p>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default Weather;
