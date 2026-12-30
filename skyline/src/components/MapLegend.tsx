import { useLanguage } from "../i18n";
import type { Overlay } from "../lib/weatherMap";

// Discrete samples at labeled ticks from WeatherAPI's forecast map legends.
// https://www.weatherapi.com/docs/weather-maps/
const legends: Record<Overlay, { unit: string; stops: [number, string][] }> = {
  tmp2m: {
    unit: "°C",
    stops: [
      [-50, "#000082"], [-20, "#0078ff"], [0, "#96fffe"], [10, "#79ff77"],
      [20, "#ffff00"], [30, "#ff9400"], [40, "#ff0000"],
    ],
  },
  precip: {
    unit: "mm/h",
    stops: [
      [0, "#eff6ff"], [4, "#50aaff"], [8, "#329bff"],
      [16, "#008cff"], [32, "#ffc800"], [64, "#ff5000"],
    ],
  },
  pressure: {
    unit: "hPa",
    stops: [
      [940, "#78148c"], [980, "#006ee6"], [1000, "#60c8ff"], [1020, "#ffefb3"], [1040, "#dc321e"],
    ],
  },
  wind: {
    unit: "m/s",
    stops: [
      [0, "#fdfeff"], [8.2, "#80bdff"], [17, "#2e92fd"], [21, "#ffdc00"],
      [29, "#ff8000"], [33, "#eb0001"], [51, "#8c0078"],
    ],
  },
};

export default function MapLegend({ mapType }: { mapType: Overlay }) {
  const { locale, text } = useLanguage();
  const data = legends[mapType];
  const number = new Intl.NumberFormat(locale, { useGrouping: false });

  return (
    <div className="map-legend map-key">
      <h3>{text.mapTypes[mapType]} · {data.unit}</h3>
      <div className="flex gap-1">
        {data.stops.map(([value, color]) => (
          <span key={value} className="flex-1 text-center font-mono">
            <span className="block h-2 rounded-xs" style={{ backgroundColor: color }} />
            {number.format(value)}
          </span>
        ))}
      </div>
    </div>
  );
}
