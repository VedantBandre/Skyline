import { Component, lazy, Suspense, useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { useLanguage } from "../i18n";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatTime, localDate, type ForecastTimeline } from "../lib/forecast";
import { useOnline } from "../lib/useOnline";
import { overlayEpoch, type MapType } from "../lib/weatherMap";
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
  deferLoad: boolean;
  mapType: MapType;
  timeline: ForecastTimeline;
  now: number;
  zone?: string;
};

export default function MapPanel({ deferLoad, mapType, timeline, zone, now, ...props }: Props) {
  const { text } = useLanguage();
  const hour = timeline.hours[timeline.index];
  const epoch = overlayEpoch(now, hour);
  const panel = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const online = useOnline();

  useEffect(() => {
    // Let the first forecast render before downloading the map. Once mounted,
    // keep the map in place through city changes and connection loss.
    if (visible || deferLoad || !online) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    });
    observer.observe(panel.current!);
    return () => observer.disconnect();
  }, [deferLoad, online, visible]);

  const placeholder = online
    ? <Skeleton className="size-full" />
    : <p className="m-auto px-4 text-center" role="status">{text.mapOffline}</p>;
  return (
    <div className="map-panel" data-offline={!online && !visible} ref={panel}>
      <MapBoundary fallback={text.mapUnavailable}>
        <Suspense fallback={placeholder}>
          {visible ? (
            <>
              <Map {...props} layer={mapType} epoch={epoch} />
              {zone && hour && (
                <MapTime timeline={timeline} epoch={epoch} now={now} zone={zone} />
              )}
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
