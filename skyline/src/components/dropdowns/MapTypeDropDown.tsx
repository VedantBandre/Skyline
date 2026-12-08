import type { Dispatch, SetStateAction } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

type Props = {
    mapType : string
    setMapType : Dispatch<SetStateAction<string>>
}

export function MapTypeDropdown ({ mapType, setMapType } : Props) {
  // human readable label lookup
  const currentLabel = weatherMapTypes.find(t => t.value === mapType)?.label;

  return (
    <Select value={mapType} onValueChange={(value) => value && setMapType(value)}>
        <SelectTrigger aria-label="Kartentyp" className="min-w-0 w-full md:w-[180px]">
            <SelectValue className="min-w-0" placeholder="Kartentyp">
                <span className="truncate">{currentLabel}</span>
            </SelectValue>
        </SelectTrigger>
        
        <SelectContent className="z-[1001] min-w-52 p-2">
            {weatherMapTypes.map((type) => (
                <SelectItem key={type.value} value={type.value} className='capitalize'>
                    {type.label}
                </SelectItem>
            ))}
        </SelectContent>
    </Select>
  )
}

const weatherMapTypes = [
    { value: "tmp2m", label: "Temperatur" },
    { value: "precip", label: "Niederschlag" },
    { value: "pressure", label: "Luftdruck" },
    { value: "wind", label: "Windgeschwindigkeit" }
];
