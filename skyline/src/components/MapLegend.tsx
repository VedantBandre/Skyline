import { mapTypes, useLanguage, type MapType } from "../i18n";

type Props = {
  mapType: string;
};

interface ColorStop {
  value: number;
  color: string;
}

export default function MapLegend({ mapType }: Props) {
  const { locale, text } = useLanguage();
  const legendType = mapTypes.find((type) => type === mapType);
  if (!legendType) return null;

  const data = mapTypeData[legendType];
  const number = new Intl.NumberFormat(locale, { useGrouping: false });

  return (
    <div className="map-legend">
      <h3>{text.mapTypes[legendType]} · {data.unit}</h3>
      <div className="flex gap-1">
        {data.stops.map(stop => (
          <span key={stop.value} className="flex-1 text-center font-mono">
            <span className="block h-2 rounded-xs" style={{ backgroundColor: stop.color }} />
            {number.format(stop.value)}
          </span>
        ))}
      </div>
    </div>
  );
}

const mapTypeData: Record<MapType, { unit: string; stops: ColorStop[] }> = {
  tmp2m: {
    unit: "°C",
    stops: [
      { value: -30, color: "#4c1d95" },
      { value: -10, color: "#2563eb" },
      { value: 0, color: "#0ea5e9" },
      { value: 10, color: "#22c55e" },
      { value: 20, color: "#eab308" },
      { value: 30, color: "#f97316" },
      { value: 40, color: "#dc2626" },
    ],
  },
  precip: {
    unit: "mm",
    stops: [
      { value: 0, color: "rgba(186, 230, 253, 0.2)" },
      { value: 0.5, color: "#60a5fa" },
      { value: 2, color: "#2563eb" },
      { value: 10, color: "#1d4ed8" },
      { value: 50, color: "#1e3a8a" },
    ],
  },
  pressure: {
    unit: "mb",
    stops: [
      { value: 950, color: "#a855f7" },
      { value: 1000, color: "#3b82f6" },
      { value: 1013, color: "#10b981" },
      { value: 1030, color: "#f59e0b" },
      { value: 1050, color: "#ef4444" },
    ],
  },
  wind: {
    unit: "km/h",
    stops: [
      { value: 0, color: "#94a3b8" },
      { value: 20, color: "#6366f1" },
      { value: 40, color: "#8b5cf6" },
      { value: 60, color: "#d946ef" },
      { value: 100, color: "#f43f5e" },
      { value: 150, color: "#fbbf24" },
    ],
  },
};
