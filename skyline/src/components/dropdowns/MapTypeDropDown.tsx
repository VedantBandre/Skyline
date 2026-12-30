import { Layers, MapPin } from "lucide-react";
import { useLanguage } from "../../i18n";
import { isOverlay, overlays, pinMetrics, type MapType } from "../../lib/weatherMap";
import {
  Select, SelectContent, SelectGroup, SelectItem, SelectLabel,
  SelectSeparator, SelectTrigger, SelectValue,
} from "../ui/select";

type Props = {
  mapType: MapType;
  setMapType: (type: MapType) => void;
};

export function MapTypeDropdown({ mapType, setMapType }: Props) {
  const { text } = useLanguage();
  const currentLabel = isOverlay(mapType) ? text.mapTypes[mapType] : text[mapType];

  return (
    <Select<MapType> value={mapType} onValueChange={value => value && setMapType(value)}>
      <SelectTrigger aria-label={text.mapType} title={currentLabel} className="min-w-0 w-full">
        <SelectValue className="min-w-0">
          <span className="truncate">{currentLabel}</span>
        </SelectValue>
      </SelectTrigger>
      <SelectContent className="min-w-[min(14rem,var(--available-width))] max-h-[min(30rem,var(--available-height))]">
        <SelectGroup>
          <SelectLabel className="flex items-center gap-2 font-medium">
            <Layers size={14} aria-hidden />{text.mapLayers}
          </SelectLabel>
          {overlays.map(type => (
            <SelectItem key={type} value={type}>{text.mapTypes[type]}</SelectItem>
          ))}
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel className="flex items-center gap-2 font-medium">
            <MapPin size={14} aria-hidden />{text.atPin}
          </SelectLabel>
          {pinMetrics.map(({ label }) => (
            <SelectItem key={label} value={label}>{text[label]}</SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
