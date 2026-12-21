import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search, MapPin, LocateFixed, Wind, Droplets, Eye, Gauge,
  Sunrise, Sunset, Thermometer, CloudSun, RefreshCw, Cloud,
  Sun, Moon, CloudRain, CloudSnow, CloudLightning, CloudFog,
  Compass, CalendarDays, AlertCircle
} from "lucide-react";

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

function weatherInfo(code, isDay = 1) {
  if (code === 0) return { label: "Clear sky", icon: isDay ? Sun : Moon };
  if ([1, 2].includes(code)) return { label: "Partly cloudy", icon: CloudSun };
  if (code === 3) return { label: "Overcast", icon: Cloud };
  if ([45, 48].includes(code)) return { label: "Foggy", icon: CloudFog };
  if ([51, 53, 55, 56, 57].includes(code)) return { label: "Drizzle", icon: CloudRain };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { label: "Rain", icon: CloudRain };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { label: "Snow", icon: CloudSnow };
  if ([95, 96, 99].includes(code)) return { label: "Thunderstorm", icon: CloudLightning };
  return { label: "Weather conditions", icon: CloudSun };
}

function formatDay(dateString, index) {
  if (index === 0) return "Today";
  return new Date(`${dateString}T12:00:00`).toLocaleDateString("en", { weekday: "short" });
}

function formatTime(value) {
  if (!value) return "--:--";
  return value.slice(11, 16);
}

export default function App() {
  const [city, setCity] = useState("New Delhi");
  const [query, setQuery] = useState("");
  const [place, setPlace] = useState(null);
  const [weather, setWeather] = useState(null);
  const [unit, setUnit] = useState("c");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);

  const temperature = useCallback((value) => {
    if (value == null) return "--";
    return Math.round(unit === "c" ? value : value * 9 / 5 + 32);
  }, [unit]);

  const windSpeed = useCallback((value) => {
    if (value == null) return "--";
    return unit === "c" ? `${Math.round(value)} km/h` : `${Math.round(value * 0.621371)} mph`;
  }, [unit]);

  const loadWeather = useCallback(async (location) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        latitude: location.latitude,
        longitude: location.longitude,
        current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m",
        daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max",
        timezone: "auto",
        forecast_days: "5"
      });
      const response = await fetch(`${WEATHER_URL}?${params}`);
      if (!response.ok) throw new Error("Weather service is temporarily unavailable. Please try again.");
      const data = await response.json();
      if (!data.current || !data.daily) throw new Error("Weather data could not be found for this location.");
      setPlace(location);
      setWeather(data);
      setCity(location.name);
      setUpdatedAt(new Date());
    } catch (err) {
      setError(err.message || "Something went wrong while loading weather data.");
    } finally {
      setLoading(false);
    }
  }, []);

  const searchCity = async (event) => {
    event?.preventDefault();
    const term = query.trim();
    if (!term) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${GEO_URL}?name=${encodeURIComponent(term)}&count=8&language=en&format=json`);
      if (!response.ok) throw new Error("Could not search for that city. Please try again.");
      const data = await response.json();
      if (!data.results?.length) throw new Error(`No city found for "${term}". Check the spelling and try again.`);
      const result = data.results[0];
      await loadWeather({
        name: result.name,
        country: result.country,
        admin1: result.admin1,
        latitude: result.latitude,
        longitude: result.longitude
      });
      setQuery("");
    } catch (err) {
      setError(err.message || "Unable to find that location.");
      setLoading(false);
    }
  };

  const useMyLocation = () => {
    setError("");
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.");
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        const response = await fetch(`${GEO_URL}?latitude=${coords.latitude}&longitude=${coords.longitude}&count=1&language=en&format=json`);
        const data = await response.json();
        const result = data.results?.[0];
        await loadWeather({
          name: result?.name || "Your location",
          country: result?.country || "",
          latitude: coords.latitude,
          longitude: coords.longitude
        });
      } catch {
        await loadWeather({ name: "Your location", latitude: coords.latitude, longitude: coords.longitude });
      }
    }, (geoError) => {
      setLoading(false);
      setError(geoError.code === 1 ? "Location permission was denied. You can search for a city instead." : "Unable to detect your location. Please try again.");
    }, { enableHighAccuracy: false, timeout: 10000 });
  };

  useEffect(() => {
    loadWeather({ name: "New Delhi", country: "India", latitude: 28.6139, longitude: 77.2090 });
  }, [loadWeather]);

  const current = weather?.current;
  const daily = weather?.daily;
  const info = current ? weatherInfo(current.weather_code, current.is_day) : { label: "Loading weather", icon: CloudSun };
  const CurrentIcon = info.icon;
  const locationLabel = [place?.name, place?.admin1, place?.country].filter(Boolean).join(", ");

  const forecast = useMemo(() => {
    if (!daily) return [];
    return daily.time.map((date, index) => ({
      date,
      code: daily.weather_code[index],
      max: daily.temperature_2m_max[index],
      min: daily.temperature_2m_min[index]
    }));
  }, [daily]);

  const metrics = current ? [
    { label: "Feels like", value: `${temperature(current.apparent_temperature)}°`, icon: Thermometer, detail: "Perceived temperature" },
    { label: "Humidity", value: `${current.relative_humidity_2m}%`, icon: Droplets, detail: "Relative humidity" },
    { label: "Wind speed", value: windSpeed(current.wind_speed_10m), icon: Wind, detail: "10 m above ground" },
    { label: "Precipitation", value: `${current.precipitation} mm`, icon: CloudRain, detail: "Current amount" }
  ] : [];

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="SkyCast home">
          <span className="brand-mark"><CloudSun size={23} /></span>
          <span>sky<span className="brand-light">cast</span></span>
        </a>
        <div className="topbar-right">
          <span className="live-indicator"><span /> LIVE WEATHER</span>
          <button className="unit-switch" onClick={() => setUnit(unit === "c" ? "f" : "c")} aria-label="Change temperature unit">
            <span className={unit === "c" ? "selected" : ""}>°C</span>
            <span className="switch-divider">/</span>
            <span className={unit === "f" ? "selected" : ""}>°F</span>
          </button>
        </div>
      </header>

      <section className="intro">
        <div>
          <p className="eyebrow">WEATHER AT A GLANCE</p>
          <h1>Know before<br /><span>you go.</span></h1>
          <p className="intro-copy">Clear skies or a chance of rain — get the insight to plan your day.</p>
        </div>
        <div className="search-panel">
          <form className="search-box" onSubmit={searchCity}>
            <Search size={19} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search a city..." aria-label="Search a city" />
            <button type="submit" disabled={loading || !query.trim()}>Search</button>
          </form>
          <button className="location-button" onClick={useMyLocation} disabled={loading}>
            <LocateFixed size={16} /> Use my current location
          </button>
        </div>
      </section>

      {error && <div className="error-banner" role="alert"><AlertCircle size={18} />{error}</div>}

      <section className={`weather-layout ${loading ? "is-loading" : ""}`}>
        <article className="current-card">
          <div className="card-topline">
            <span className="section-kicker"><MapPin size={14} /> CURRENT WEATHER</span>
            <button className="refresh-button" onClick={() => place && loadWeather(place)} disabled={loading || !place} title="Refresh weather"><RefreshCw size={16} /></button>
          </div>
          {current ? (
            <>
              <div className="place-name">{locationLabel || city}</div>
              <div className="current-main">
                <div>
                  <div className="temperature">{temperature(current.temperature_2m)}<span>°</span></div>
                  <div className="condition">{info.label}</div>
                </div>
                <div className="main-weather-icon"><CurrentIcon size={88} strokeWidth={1.25} /></div>
              </div>
              <div className="current-bottom">
                <div><span>H</span> {temperature(daily?.temperature_2m_max?.[0])}°</div>
                <div><span>L</span> {temperature(daily?.temperature_2m_min?.[0])}°</div>
                <div className="updated">Updated {updatedAt?.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
              </div>
            </>
          ) : <div className="loading-state">{loading ? "Loading weather..." : "Weather data unavailable"}</div>}
          {loading && <div className="loading-bar" />}
        </article>

        <article className="details-card">
          <div className="section-heading"><div><p className="eyebrow">THE DETAILS</p><h2>Today's conditions</h2></div><span className="detail-date">{new Date().toLocaleDateString("en", { month: "short", day: "numeric" })}</span></div>
          <div className="metrics-grid">
            {metrics.map(({ label, value, icon: Icon, detail }) => (
              <div className="metric" key={label}>
                <div className="metric-icon"><Icon size={19} /></div>
                <div><p>{label}</p><strong>{value}</strong><small>{detail}</small></div>
              </div>
            ))}
          </div>
          {daily && <div className="sun-times">
            <div><Sunrise size={18} /><span>Sunrise</span><strong>{formatTime(daily.sunrise?.[0])}</strong></div>
            <div><Sunset size={18} /><span>Sunset</span><strong>{formatTime(daily.sunset?.[0])}</strong></div>
            <div><Gauge size={18} /><span>UV index</span><strong>{daily.uv_index_max?.[0] ?? "--"}</strong></div>
          </div>}
        </article>
      </section>

      <section className="forecast-section">
        <div className="forecast-heading">
          <div><p className="eyebrow">PLAN AHEAD</p><h2>5-day forecast</h2></div>
          <span><CalendarDays size={16} /> NEXT FIVE DAYS</span>
        </div>
        <div className="forecast-grid">
          {forecast.map((day, index) => {
            const DayIcon = weatherInfo(day.code).icon;
            return <article className={`forecast-card ${index === 0 ? "today" : ""}`} key={day.date}>
              <span className="forecast-day">{formatDay(day.date, index)}</span>
              <DayIcon size={31} strokeWidth={1.5} className="forecast-icon" />
              <span className="forecast-condition">{weatherInfo(day.code).label}</span>
              <div className="forecast-temps"><strong>{temperature(day.max)}°</strong><span>{temperature(day.min)}°</span></div>
            </article>;
          })}
          {!forecast.length && <div className="forecast-empty">Your forecast will appear here once weather data loads.</div>}
        </div>
      </section>

      <footer className="footer">
        <div className="footer-brand"><CloudSun size={18} /> SKYCAST</div>
        <p>Weather data provided by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>. Built with React.</p>
        <span>MADE FOR EVERY FORECAST</span>
      </footer>
    </main>
  );
}
