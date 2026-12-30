import { Component, lazy, Suspense, useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { useLanguage } from "../i18n";
import MapLegend from "./MapLegend";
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

export default function MapPanel(props: ComponentProps<typeof Map>) {
  const { text } = useLanguage();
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
              <Map {...props} />
              <MapLegend mapType={props.mapType} />
            </>
          ) : placeholder}
        </Suspense>
      </MapBoundary>
    </div>
  );
}
