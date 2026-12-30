import { Component, lazy, Suspense, useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { useLanguage } from "../i18n";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatTime, localDate, type ForecastTimeline } from "../lib/forecast";
import { isOverlay, overlayEpoch, pinMetrics, type MapType } from "../lib/weatherMap";
import MapPinForecast from "./MapPinForecast";
import { Skeleton } from "./ui/skeleton";

const Map = lazy(() => import("./Map"));

// A missing map chunk or unsupported WebGL must leave the forecast usable.
class MapBoundary extends Component<{ children: ReactNode; fallback: string }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed
      ? <p className="m-auto" role="status">{this.props.fallback}</p>
      : this.props.children;
  }
}

type Props = Pick<ComponentProps<typeof Map>, "coords" | "onMapClick"> & {
  mapType: MapType;
  timeline: ForecastTimeline;
  now: number;
  zone?: string;
};

export default function MapPanel({ mapType, timeline, zone, now, ...props }: Props) {
  const { text } = useLanguage();
  const hour = timeline.hours[timeline.index];
  const layer = isOverlay(mapType) ? mapType : undefined;
  const metric = pinMetrics.find(item => item.label === mapType);
  const epoch = layer ? overlayEpoch(now, hour) : hour?.time_epoch;
  const panel = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    });
    observer.observe(panel.current!);
    return () => observer.disconnect();
  }, []);

  const placeholder = <Skeleton className="size-full" />;
  return (
    <div className="map-panel" ref={panel}>
      <MapBoundary fallback={text.mapUnavailable}>
        <Suspense fallback={placeholder}>
          {visible ? (
            <>
              <Map {...props} layer={layer} epoch={epoch ?? now / 1000} />
              {zone && hour && epoch !== undefined && (
                <MapTime timeline={timeline} epoch={epoch} now={now} zone={zone} />
              )}
              {metric && zone && <MapPinForecast metric={metric} timeline={timeline} zone={zone} />}
            </>
          ) : placeholder}
        </Suspense>
      </MapBoundary>
    </div>
  );
}

function MapTime({ timeline, epoch, zone, now }: {
  timeline: ForecastTimeline;
  epoch: number;
  zone: string;
  now: number;
}) {
  const { locale, text } = useLanguage();
  const { index, hours, onSelect } = timeline;
  const date = localDate(epoch, zone);
  const today = localDate(now / 1000, zone);
  const day = date > today ? text.tomorrow : date === today ? text.today : text.yesterday;

  return (
    <div className="map-time" role="group" aria-label={text.mapTime}>
      <button disabled={index === 0} onClick={() => onSelect(0)}>{text.now}</button>
      <button aria-label={text.previousHour} disabled={index === 0} onClick={() => onSelect(index - 1)}>
        <ChevronLeft size={17} />
      </button>
      <time dateTime={new Date(epoch * 1000).toISOString()}>
        {day} {formatTime(epoch, zone, locale)}
      </time>
      <button aria-label={text.nextHour} disabled={index === hours.length - 1} onClick={() => onSelect(index + 1)}>
        <ChevronRight size={17} />
      </button>
    </div>
  );
}
