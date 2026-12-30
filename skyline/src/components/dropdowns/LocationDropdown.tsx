import { useLanguage } from "../../i18n";
import { cities } from "../../lib/locations";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

type Props = {
  location: string;
  setLocation: (city: string) => void;
};

export function LocationDropdown({ location, setLocation }: Props) {
  const { text } = useLanguage();
  const displayValue = location === "custom" ? text.customLocation : location;

  return (
    <Select value={location} onValueChange={(value) => value && setLocation(value)}>
      <SelectTrigger aria-label={text.location} title={displayValue} className="min-w-0 w-full">
        <SelectValue className="min-w-0">
          <span className="truncate">{displayValue}</span>
        </SelectValue>
      </SelectTrigger>
      <SelectContent className="max-h-[min(18rem,var(--available-height))]">
        {cities.map(city => <SelectItem key={city} value={city}>{city}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}
