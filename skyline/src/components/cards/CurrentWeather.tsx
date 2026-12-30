import { MapPin, Sunrise, Sunset } from "lucide-react";
import { useLanguage } from "../../i18n";
import { getCondition } from "../../lib/conditions";
import { formatTime, nextSunEvent } from "../../lib/forecast";
import type { WeatherForecast } from "../../schemas/weatherSchema";
import WeatherIcon from "../WeatherIcon";
import Card from "./Card";

type Props = { data: WeatherForecast; now: number };

export default function CurrentWeather({ data, now }: Props) {
  const { text, language, locale } = useLanguage();
  const { current, location } = data;
  const code = current.condition.code;
  const isDay = current.is_day === 1;
  const condition = getCondition(code, isDay, language);
  const event = nextSunEvent(data, now);
  const SunIcon = event?.event === "sunrise" ? Sunrise : Sunset;
  const precipitation = current.precip_mm == null
    ? text.noReading
    : new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(current.precip_mm) + " mm";
  const updated = formatTime(current.last_updated_epoch, location.tz_id, locale);

  return (
    <Card
      className="current"
      title={<><MapPin size={17} aria-hidden /><span>{location.name}</span></>}
      actions={
        <time dateTime={new Date(current.last_updated_epoch * 1000).toISOString()}>
          {text.updated} {updated}
        </time>
      }
    >
      <div className="conditions">
        <div className="reading" data-long={condition.short.length > 12}>
          <WeatherIcon code={code} isDay={isDay} className="reading-icon" />
          <p className="temperature">{Math.round(current.temp_c)} °C</p>
          <p className="condition-label" title={condition.full}>
            <span aria-hidden>{condition.short}</span>
            <span className="sr-only">{condition.full}</span>
          </p>
        </div>
        {event && (
          <div className="sun-event">
            <SunIcon size={21} aria-hidden />
            {text[event.event]}
            <time>{event.time}</time>
          </div>
        )}
      </div>
      <dl className="current-stats">
        <div><dt>{text.feelsLike}</dt><dd>{Math.round(current.feelslike_c)} °C</dd></div>
        <div><dt>{text.precipitation}</dt><dd>{precipitation}</dd></div>
        <div><dt>{text.humidity}</dt><dd>{current.humidity} %</dd></div>
      </dl>
    </Card>
  );
}
