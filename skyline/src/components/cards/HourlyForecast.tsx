import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLayoutEffect, useRef, type KeyboardEvent } from "react";
import { useLanguage } from "../../i18n";
import { getCondition } from "../../lib/conditions";
import { formatTime, localDate, type ForecastTimeline } from "../../lib/forecast";
import Precipitation from "../Precipitation";
import WeatherIcon from "../WeatherIcon";
import Card from "./Card";

type Props = { timeline: ForecastTimeline; zone: string; now: number };

export default function HourlyForecast({ timeline, zone, now }: Props) {
  const { text, language, locale } = useLanguage();
  const { index, onSelect } = timeline;
  const strip = useRef<HTMLDivElement>(null);
  const today = localDate(now / 1000, zone);
  const hours = timeline.hours.map(hour => ({
    ...hour,
    label: getCondition(hour.condition.code, hour.is_day === 1, language),
    time: formatTime(hour.time_epoch, zone, locale),
    tomorrow: localDate(hour.time_epoch, zone) !== today,
  }));
  const selected = hours[index];
  // Map controls can change the hour while the strip is offscreen.
  useLayoutEffect(() => {
    const row = strip.current;
    const target = row?.children[index];
    if (!row || !target) return;
    const reveal = (behavior: ScrollBehavior) => {
      const item = target.getBoundingClientRect();
      const viewport = row.getBoundingClientRect();
      if (item.left < viewport.left - 1 || item.right > viewport.right + 1) {
        row.scrollBy({ left: item.left - viewport.left - (viewport.width - item.width) / 2, behavior });
      }
    };
    reveal("auto");

    // Rotation and split screen can change how many hours fit without changing the selection.
    let width = row.clientWidth;
    const observer = new ResizeObserver(() => {
      if (row.clientWidth === width) return;
      width = row.clientWidth;
      reveal("instant");
    });
    observer.observe(row);
    return () => observer.disconnect();
  }, [index, selected?.time_epoch]);

  if (!selected) {
    return <Card className="hourly" title={text.hourlyForecast}><p>{text.noHours}</p></Card>;
  }

  function selectHour(next: number, focus = false) {
    const target = strip.current?.children[next] as HTMLButtonElement | undefined;
    if (!target) return;
    onSelect(next);
    if (focus) target.focus({ preventScroll: true });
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
        </p>
      </div>
    </Card>
  );
}
