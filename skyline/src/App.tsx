import { useLayoutEffect, useState } from "react";
import { ForecastError } from "./api";
import AdditionalInfo from "./components/cards/AdditionalInfo";
import CurrentWeather from "./components/cards/CurrentWeather";
import DailyForecast from "./components/cards/DailyForecast";
import HourlyForecast from "./components/cards/HourlyForecast";
import { LocationDropdown } from "./components/dropdowns/LocationDropdown";
import { MapTypeDropdown } from "./components/dropdowns/MapTypeDropDown";
import { ForecastSkeleton } from "./components/ForecastSkeleton";
import LanguageToggle from "./components/LanguageToggle";
import LightDarkToggle, { type Theme } from "./components/LightDarkToggle";
import MapPanel from "./components/MapPanel";
import { LanguageContext, useLanguage, type Language } from "./i18n";
import { upcomingHours, type ForecastTimeline } from "./lib/forecast";
import type { MapType } from "./lib/weatherMap";
import { pinFromLocation, validLocation } from "./lib/locations";
import { usePreference } from "./lib/usePreference";
import { useWeather } from "./lib/useWeather";

export default function App() {
  const [language, setLanguage] = usePreference<Language>("language", "de", v => v === "de" || v === "en");
  const [theme, setTheme] = usePreference<Theme>("theme", "dark", v => v === "dark" || v === "light");
  const [location, setLocation] = usePreference<string>("location", "Saarbrücken", validLocation);
  const [mapType, setMapType] = useState<MapType>("tmp2m");
  const [selectedTime, setSelectedTime] = useState<number>();
  const forecast = useWeather(location);
  const { query, now, data, stale } = forecast;
  const pin = pinFromLocation(location);
  const hours = data ? upcomingHours(data, now) : [];
  const timeline: ForecastTimeline = {
    hours,
    index: Math.max(0, hours.findIndex(hour => hour.time_epoch === selectedTime)),
    onSelect: index => setSelectedTime(index === 0 ? undefined : hours[index]?.time_epoch),
  };

  const selectedHour = hours[timeline.index];

  function selectLocation(next: string) {
    setSelectedTime(undefined);
    setLocation(next);
  }

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.classList.toggle("dark", theme === "dark");
    const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (themeColor) themeColor.content = getComputedStyle(root).getPropertyValue("--background").trim();
  }, [theme, language]);

  return (
    <LanguageContext.Provider value={language}>
      <div className="dashboard">
        <header className="dashboard-header">
          <h1>Skyline</h1>
          <div className="dropdowns">
            <LocationDropdown location={pin ? "custom" : location} setLocation={selectLocation} />
            <MapTypeDropdown mapType={mapType} setMapType={setMapType} />
          </div>
          <div className="preferences">
            <RepositoryLink />
            <LightDarkToggle theme={theme} onChange={setTheme} />
            <LanguageToggle onChange={setLanguage} />
          </div>
        </header>

        <main className="dashboard-grid">
          <MapPanel
            deferLoad={query.isPending}
            coords={pin ?? data?.location}
            mapType={mapType}
            now={now}
            zone={data?.location.tz_id}
            timeline={timeline}
            onMapClick={(lat, lon) => selectLocation(lat.toFixed(4) + "," + lon.toFixed(4))}
          />
          {stale && <ForecastNotice forecast={forecast} />}
          {!data && query.isFetching && <ForecastSkeleton />}
          {data && (
            <>
              <CurrentWeather data={data} now={now} />
              <HourlyForecast key={location} timeline={timeline} zone={data.location.tz_id} now={now} />
              <DailyForecast data={data} now={now} />
              <AdditionalInfo
                current={data.current}
                stale={stale}
                hour={selectedHour?.time_epoch > now / 1000 ? selectedHour : undefined}
                zone={data.location.tz_id}
                now={now}
              />
            </>
          )}
        </main>
      </div>
    </LanguageContext.Provider>
  );
}

function RepositoryLink() {
  const { text } = useLanguage();
  return (
    <a
      href="https://github.com/VedantBandre/Skyline"
      target="_blank"
      rel="noopener noreferrer"
      aria-label={text.repository}
      title={text.repository}
      className="repository-link"
    >
      <svg width="24" height="24" aria-hidden="true">
        <use href="/icons.svg#github-icon" />
      </svg>
    </a>
  );
}

function ForecastNotice({ forecast }: { forecast: ReturnType<typeof useWeather> }) {
  const { text, locale } = useLanguage();
  const { query, online, data } = forecast;
  const { error, isError, refetch, isFetching } = query;
  if (online && !isError && !data) return null;
  const limited = error instanceof ForecastError && error.status === 429;
  const message = !online ? text.offline : !isError ? text.loading : limited ? text.rateLimit : text.unavailable;
  const observed = data && new Date(data.current.last_updated_epoch * 1000);
  return (
    <div role="status" className="forecast-notice">
      <p>
        {message}
        {data && observed && (
          <> {text.stale} {text.updated} <time dateTime={observed.toISOString()}>
            {observed.toLocaleString(locale, {
              timeZone: data.location.tz_id, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
            })}
          </time></>
        )}
      </p>
      {online && isError && (
        <button className="dashboard-control px-4" disabled={isFetching} onClick={() => refetch()}>
          {text.retry}
        </button>
      )}
    </div>
  );
}
