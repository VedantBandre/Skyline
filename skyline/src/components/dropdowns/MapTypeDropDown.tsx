import { useLanguage } from "../../i18n";
import { overlays, type MapType } from "../../lib/weatherMap";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

type Props = {
  mapType: MapType;
  setMapType: (type: MapType) => void;
};

export function MapTypeDropdown({ mapType, setMapType }: Props) {
  const { text } = useLanguage();
  const currentLabel = text.mapTypes[mapType];

  return (
    <Select<MapType> value={mapType} onValueChange={value => value && setMapType(value)}>
      <SelectTrigger aria-label={text.mapType} title={currentLabel} className="min-w-0 w-full">
        <SelectValue className="min-w-0">
          <span className="truncate">{currentLabel}</span>
        </SelectValue>
      </SelectTrigger>
      <SelectContent className="min-w-[min(14rem,var(--available-width))]">
        {overlays.map(type => (
          <SelectItem key={type} value={type}>{text.mapTypes[type]}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
