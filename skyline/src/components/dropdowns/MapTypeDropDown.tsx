import type { Dispatch, SetStateAction } from "react";
import { mapTypes, useLanguage } from "../../i18n";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

type Props = {
    mapType: string;
    setMapType: Dispatch<SetStateAction<string>>;
};

export function MapTypeDropdown({ mapType, setMapType }: Props) {
    const { text } = useLanguage();
    const selectedType = mapTypes.find((type) => type === mapType);
    const currentLabel = selectedType ? text.mapTypes[selectedType] : text.mapType;

    return (
        <Select value={mapType} onValueChange={(value) => value && setMapType(value)}>
            <SelectTrigger aria-label={text.mapType} title={currentLabel} className="min-w-0 w-full md:w-[180px]">
                <SelectValue className="min-w-0">
                    <span className="truncate">{currentLabel}</span>
                </SelectValue>
            </SelectTrigger>

            <SelectContent className="min-w-[min(14rem,var(--available-width))]">
                {mapTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                        <span className="whitespace-normal [overflow-wrap:anywhere]">
                            {text.mapTypes[type]}
                        </span>
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
