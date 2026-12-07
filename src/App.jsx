import { useState, useEffect } from "react";
import "./App.css";
import { searchCity, getWeather, describeWeather } from "./weather";

function dayName(dateString, index) {
  if (index === 0) return "Today";
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "short",
  });
}

// Plain async function: it only fetches and returns data, no state inside.
async function fetchCity(name) {
  const found = await searchCity(name);
  const data = await getWeather(found.latitude, found.longitude);
  return { found, data };
}

function App() {
  const [query, setQuery] = useState("");
  const [place, setPlace] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true); // true because we load Lagos on start
  const [error, setError] = useState("");

  // Load Lagos when the app first opens
  useEffect(() => {
    let cancelled = false;

    fetchCity("Lagos")
      .then(({ found, data }) => {
        if (cancelled) return;
        setPlace(found);
        setWeather(data);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || "Something went wrong.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const name = query.trim();
    if (!name) return;

    setLoading(true);
    setError("");

    try {
      const { found, data } = await fetchCity(name);
      setPlace(found);
      setWeather(data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const current = weather?.current;
  const daily = weather?.daily;
  const now = current ? describeWeather(current.weather_code) : null;

  return (
    <div className="atmos">
      <header className="atmos-header">
        <h1 className="atmos-logo">Atmos</h1>
        <p className="atmos-tagline">A clearer view of the day.</p>
      </header>

      <form className="search" onSubmit={handleSubmit}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a city, e.g. Abuja"
          aria-label="Search for a city"
        />
        <button type="submit" disabled={loading}>
          {loading ? "Loading..." : "Search"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {current && place && (
        <main>
          <section className="current-card">
            <p className="place">
              {place.city}, {place.country}
            </p>
            <div className="current-main">
              <span className="current-icon">{now.icon}</span>
              <span className="current-temp">
                {Math.round(current.temperature_2m)}°C
              </span>
            </div>
            <p className="current-label">{now.label}</p>

            <div className="current-details">
              <div>
                <span>Feels like</span>
                <strong>{Math.round(current.apparent_temperature)}°C</strong>
              </div>
              <div>
                <span>Humidity</span>
                <strong>{current.relative_humidity_2m}%</strong>
              </div>
              <div>
                <span>Wind</span>
                <strong>{Math.round(current.wind_speed_10m)} km/h</strong>
              </div>
            </div>
          </section>

          <section className="forecast">
            <h2>7-day forecast</h2>
            <div className="forecast-list">
              {daily.time.map((date, i) => {
                const day = describeWeather(daily.weather_code[i]);
                return (
                  <div className="forecast-day" key={date}>
                    <span className="forecast-name">{dayName(date, i)}</span>
                    <span className="forecast-icon">{day.icon}</span>
                    <span className="forecast-rain">
                      {daily.precipitation_probability_max[i] ?? 0}%
                    </span>
                    <span className="forecast-temps">
                      {Math.round(daily.temperature_2m_max[i])}°
                      <em> / {Math.round(daily.temperature_2m_min[i])}°</em>
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </main>
      )}

      {!current && loading && <p className="status">Loading weather...</p>}

      <footer className="atmos-footer">
        <p>Weather data by Open-Meteo.</p>
      </footer>
    </div>
  );
}

export default App;
