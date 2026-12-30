import { Cloud, Compass, Droplets, Eye, Gauge, Sun, Wind, WindArrowDown } from "lucide-react";
import { useLanguage } from "../../i18n";
import { formatTime, localDate, type ForecastHour } from "../../lib/forecast";
import type { WeatherForecast } from "../../schemas/weatherSchema";
import Card from "./Card";

const rows = [
  { label: "wind", value: "wind_kph", unit: " km/h", Icon: Wind },
  { label: "gusts", value: "gust_kph", unit: " km/h", Icon: WindArrowDown },
  { label: "windDirection", value: "wind_degree", unit: "°", Icon: Compass },
  { label: "pressure", value: "pressure_mb", unit: " hPa", Icon: Gauge },
  { label: "cloudCover", value: "cloud", unit: " %", Icon: Cloud },
  { label: "visibility", value: "vis_km", unit: " km", Icon: Eye },
  { label: "dewPoint", value: "dewpoint_c", unit: " °C", Icon: Droplets },
  { label: "uvIndex", value: "uv", unit: "", Icon: Sun },
] as const;

type Props = {
  current: WeatherForecast["current"];
  hour?: ForecastHour;
  stale: boolean;
  zone: string;
  now: number;
};

export default function AdditionalInfo({ current, hour, stale, zone, now }: Props) {
  const { locale, language, text } = useLanguage();
  const reading = hour ?? current;
  const number = new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: 1 });
  const direction = language === "de" ? reading.wind_dir?.replaceAll("E", "O") : reading.wind_dir;
  const tomorrow = hour && localDate(hour.time_epoch, zone) !== localDate(now / 1000, zone);
  const time = hour ? (
    <time dateTime={new Date(hour.time_epoch * 1000).toISOString()}>
      {tomorrow && text.tomorrow + " "}{formatTime(hour.time_epoch, zone, locale)}
    </time>
  ) : <span className="text-muted-foreground text-sm">{stale ? text.saved : text.now}</span>;

  return (
    <Card title={text.additionalInfo} className="details" actions={time}>
      <dl className="weather-details">
        {rows.map(({ label, value, unit, Icon }) => {
          const measurement = reading[value];
          const compass = value === "wind_degree" && direction ? direction + " " : "";
          return (
            <div key={value}>
              <dt><Icon size={17} aria-hidden />{text[label]}</dt>
              <dd>{measurement == null ? text.noReading : compass + number.format(measurement) + unit}</dd>
            </div>
          );
        })}
      </dl>
    </Card>
  );
}
