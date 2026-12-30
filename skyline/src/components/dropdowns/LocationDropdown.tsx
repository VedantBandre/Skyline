import type { Dispatch, SetStateAction } from "react";
import { useLanguage } from "../../i18n";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

type Props = {
    location: string;
    setLocation: Dispatch<SetStateAction<string>>;
};

export function LocationDropdown({ location, setLocation }: Props) {
    const { text } = useLanguage();
    const displayValue = location === "custom" ? text.customLocation : location;

    return (
        <Select value={location} onValueChange={(value) => value && setLocation(value)}>
            <SelectTrigger aria-label={text.location} title={displayValue} className="min-w-0 w-full md:w-[180px]">
                <SelectValue className="min-w-0">
                    <span className="truncate">{displayValue}</span>
                </SelectValue>
            </SelectTrigger>
            <SelectContent className="max-h-[min(16rem,var(--available-height))]">
                {locations.map((city) => (
                    <SelectItem key={city} value={city}>
                        {city}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

const locations = [
    "New York",
    "Reykjavik",
    "Lisbon",
    "London",
    "Madrid",
    "Paris",
    "Rome",
    "Berlin",
    "Saarbrücken",
    "Oslo",
    "Stockholm",
    "Copenhagen",
    "Helsinki",
    "Istanbul",
    "Moscow",
    "Dubai",
    "Mumbai",
    "Bangkok",
    "Singapore",
    "Hong Kong",
    "Shanghai",
    "Beijing",
    "Manila",
    "Seoul",
    "Tokyo",
    "Sydney",
    "Melbourne",
];
