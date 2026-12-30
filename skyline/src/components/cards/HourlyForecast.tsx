import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { useLanguage } from "../../i18n";
import { getCondition } from "../../lib/conditions";
import { formatTime, localDate, upcomingHours } from "../../lib/forecast";
import type { WeatherForecast } from "../../schemas/weatherSchema";
import Precipitation from "../Precipitation";
import WeatherIcon from "../WeatherIcon";
import Card from "./Card";

type Props = { data: WeatherForecast; now: number };

export default function HourlyForecast({ data, now }: Props) {
  const { text, language, locale } = useLanguage();
  const [selectedTime, setSelectedTime] = useState<number>();
  const strip = useRef<HTMLDivElement>(null);
  const zone = data.location.tz_id;
  const today = localDate(now / 1000, zone);
  const hours = upcomingHours(data, now).map(hour => ({
    ...hour,
    label: getCondition(hour.condition.code, hour.is_day === 1, language),
    time: formatTime(hour.time_epoch, zone, locale),
    tomorrow: localDate(hour.time_epoch, zone) !== today,
  }));
  const index = Math.max(0, hours.findIndex(h => h.time_epoch === selectedTime));
  const selected = hours[index];
  if (!selected) {
    return <Card className="hourly" title={text.hourlyForecast}><p>{text.noHours}</p></Card>;
  }

  function selectHour(next: number, focus = false) {
    const row = strip.current;
    const target = row?.children[next] as HTMLButtonElement | undefined;
    if (!row || !target) return;
    setSelectedTime(hours[next].time_epoch);
    if (focus) target.focus({ preventScroll: true });

    const item = target.getBoundingClientRect();
    const viewport = row.getBoundingClientRect();
    if (item.left < viewport.left || item.right > viewport.right) {
      row.scrollBy({ left: item.left - viewport.left - (viewport.width - item.width) / 2 });
    }
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, i: number) {
    const destinations: Record<string, number> = {
      ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: hours.length - 1,
    };
    const next = destinations[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectHour(next, true);
  }

  const controls = (
    <div className="hour-nav">
      <button aria-label={text.previousHour} disabled={index === 0} onClick={() => selectHour(index - 1)}>
        <ChevronLeft size={18} />
      </button>
      <button aria-label={text.nextHour} disabled={index === hours.length - 1} onClick={() => selectHour(index + 1)}>
        <ChevronRight size={18} />
      </button>
    </div>
  );

  const amount = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(selected.precip_mm);
  const rain = selected.chance_of_rain;
  const snow = selected.chance_of_snow;

  return (
    <Card title={text.hourlyForecast} actions={controls} className="hourly">
      <div className="hourly-forecast" ref={strip} role="group" aria-label={text.hourlyForecastRegion}>
        {hours.map((hour, i) => {
          const dayChange = hour.tomorrow && !hours[i - 1]?.tomorrow;
          const label = [
            hour.tomorrow ? text.tomorrow : text.today,
            hour.time, hour.label.full, Math.round(hour.temp_c) + " °C",
            text.rain + " " + hour.chance_of_rain + "%", text.snow + " " + hour.chance_of_snow + "%",
          ];
          return (
            <button
              key={hour.time_epoch}
              className="hourly-forecast-item"
              aria-pressed={i === index}
              aria-label={label.join(", ")}
              tabIndex={i === index ? 0 : -1}
              onClick={() => selectHour(i)}
              onKeyDown={e => navigate(e, i)}
            >
              {dayChange && <span className="day-change">{text.tomorrow}</span>}
              <time dateTime={new Date(hour.time_epoch * 1000).toISOString()}>
                {hour.time_epoch <= now / 1000 ? text.now : hour.time}
              </time>
              <WeatherIcon code={hour.condition.code} isDay={hour.is_day === 1} className="size-7" />
              <span className="hour-temp">{Math.round(hour.temp_c)}°</span>
              <Precipitation rain={hour.chance_of_rain} snow={hour.chance_of_snow} />
            </button>
          );
        })}
      </div>
      <div className="hour-details" aria-live="polite" aria-atomic>
        <p>{selected.tomorrow && text.tomorrow + " "}{selected.time} · {selected.label.full}</p>
        <p>
          {(rain > 0 || !snow) && <span>{text.rain} {rain} %</span>}
          {snow > 0 && <span>{text.snow} {snow} %</span>}
          <span>{amount} mm</span>
          <span>{text.gusts} {Math.round(selected.gust_kph)} km/h</span>
        </p>
      </div>
    </Card>
  );
}
