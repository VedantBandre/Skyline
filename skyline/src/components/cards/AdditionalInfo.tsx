import Card from "./Card";
import CloudIcon from "/src/assets/cloud.svg?react";
import UvIcon from "/src/assets/uv.svg?react";
import WindIcon from "/src/assets/wind.svg?react";
import PressureIcon from "/src/assets/pressure.svg?react";
import { useLanguage } from "../../i18n";
import { useWeather } from "../../lib/useWeather";
import type { Coords } from "../../types";

type Props = {
    coords: Coords;
};

const rows = [
    { label: "cloudCover", value: "cloud", unit: " %", Icon: CloudIcon },
    { label: "uvIndex", value: "uv", unit: "", Icon: UvIcon },
    { label: "windDirection", value: "wind_degree", unit: "°", Icon: WindIcon },
    { label: "pressure", value: "pressure_mb", unit: " mb", Icon: PressureIcon },
] as const;

export default function AdditionalInfo({ coords }: Props) {
    const { data } = useWeather(coords);
    const { locale, text } = useLanguage();
    const number = new Intl.NumberFormat(locale, { useGrouping: false });

    return (
        <Card title={text.additionalInfo} className="@container" childrenClassName="weather-details">
            {rows.map(({ label, value, unit, Icon }) => (
                <div className="weather-detail" key={value}>
                    <div className="flex min-w-0 items-center gap-2">
                        <Icon className="size-8 shrink-0 dark:invert" aria-hidden="true" />
                        <span className="pt-1 text-gray-700/75 [overflow-wrap:anywhere] dark:text-gray-300/75">
                            {text[label]}
                        </span>
                    </div>

                    <span className="shrink-0 whitespace-nowrap pt-1">
                        {number.format(data.current[value])}{unit}
                    </span>
                </div>
            ))}
        </Card>
    );
}
