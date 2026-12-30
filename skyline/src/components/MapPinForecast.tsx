import { useLanguage } from "../i18n";
import { formatTime, type ForecastTimeline } from "../lib/forecast";
import type { PinMetric } from "../lib/weatherMap";

type Props = { metric: PinMetric; timeline: ForecastTimeline; zone: string };

export default function MapPinForecast({ metric, timeline, zone }: Props) {
  const { text, locale } = useLanguage();
  const { hours, index } = timeline;
  const selected = hours[index]?.[metric.field];
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const first = hours[0];
  const points = hours.map(hour => ({
    offset: (hour.time_epoch - first.time_epoch) / 3600,
    value: hour[metric.field],
  }));
  const span = points.at(-1)?.offset ?? 0;

  return (
    <div className="map-key map-pin-forecast">
      <h3 className="flex items-center justify-between gap-1" aria-live="polite" aria-atomic>
        <span>{text.atPin} · {text[metric.label]}</span>
        <strong>
          {selected == null ? text.noReading : number.format(selected) + metric.unit}
        </strong>
      </h3>
      {first && span > 0 && points.some(p => p.value != null) && (
        <div aria-hidden className="flex items-center gap-1 whitespace-nowrap">
          {formatTime(first.time_epoch, zone, locale)}
          <Trend points={points} index={index} span={span} />
          +{number.format(span)} h
        </div>
      )}
    </div>
  );
}

type Point = { offset: number; value: number | null | undefined };

function Trend({ points, index, span }: { points: Point[]; index: number; span: number }) {
  const readings = points.map(p => p.value).filter(value => value != null);
  const low = Math.min(...readings);
  const high = Math.max(...readings);
  const x = (i: number) => 4 + 120 * points[i].offset / span;
  const y = (v: number) => low === high ? 13 : 22 - 18 * (v - low) / (high - low);

  return (
    <svg viewBox="0 0 128 26" className="min-w-0 flex-1 text-[var(--blue)]">
      <line x1={x(index)} x2={x(index)} y1={0} y2={26} stroke="currentColor" opacity={0.45} />
      {points.map(({ value, offset }, i) => {
        if (value == null) return null;
        // A missing hour leaves a gap in the line.
        const previous = points[i - 1];
        return (
          <g key={offset}>
            {previous?.value != null && offset - previous.offset <= 1 && (
              <line x1={x(i - 1)} y1={y(previous.value)} x2={x(i)} y2={y(value)} stroke="currentColor" strokeWidth={1.5} />
            )}
            <circle cx={x(i)} cy={y(value)} r={index === i ? 3.5 : 1} fill="currentColor" />
          </g>
        );
      })}
    </svg>
  );
}
