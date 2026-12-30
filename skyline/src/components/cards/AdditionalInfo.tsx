import { Cloud, Compass, Droplets, Eye, Gauge, Sun } from "lucide-react";
import { useLanguage } from "../../i18n";
import type { WeatherForecast } from "../../schemas/weatherSchema";
import Card from "./Card";

const rows = [
  { label: "cloudCover", value: "cloud", unit: " %", Icon: Cloud },
  { label: "uvIndex", value: "uv", unit: "", Icon: Sun },
  { label: "visibility", value: "vis_km", unit: " km", Icon: Eye },
  { label: "dewPoint", value: "dewpoint_c", unit: " °C", Icon: Droplets },
  { label: "windDirection", value: "wind_degree", unit: "°", Icon: Compass },
  { label: "pressure", value: "pressure_mb", unit: " hPa", Icon: Gauge },
] as const;

export default function AdditionalInfo({ current }: { current: WeatherForecast["current"] }) {
  const { locale, text } = useLanguage();
  const number = new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: 1 });

  return (
    <Card title={text.additionalInfo} className="details">
      <dl className="weather-details">
        {rows.map(({ label, value, unit, Icon }) => (
          <div key={value}>
            <dt><Icon size={18} aria-hidden />{text[label]}</dt>
            <dd>{number.format(current[value])}{unit}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
