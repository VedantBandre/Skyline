import WeatherIcon from "../WeatherIcon";
import Card from "./Card";
import { useLanguage } from "../../i18n";
import { useWeather } from "../../lib/useWeather";
import type { Coords } from "../../types";

type Props = {
    coords: Coords;
};

export default function CurrentWeather({ coords }: Props) {
    const { data } = useWeather(coords);
    const { locale, text } = useLanguage();
    const number = new Intl.NumberFormat(locale, { useGrouping: false });
    const { current } = data;

    return (
        <Card title={text.currentWeather} childrenClassName="flex flex-1 flex-col items-center justify-between">
            <div className="flex w-full flex-col items-center pb-2 pt-4 md:pb-4.5">
                <p className="pt-2 text-center text-4xl font-semibold">
                    {number.format(Math.round(current.temp_c))} °C
                </p>
                <WeatherIcon src={current.condition.icon} className="size-30 md:size-24" />
                <p className="text-center text-2xl font-medium [overflow-wrap:anywhere]">
                    {current.condition.text}
                </p>
            </div>

            <div className="grid w-full grid-cols-3 gap-1 px-2 pb-2 pt-6 text-center text-sm md:pt-3">
                <div className="flex min-w-0 flex-col items-center gap-2 md:gap-1">
                    <p className="text-gray-700/75 [overflow-wrap:anywhere] dark:text-gray-300/75">{text.feelsLike}</p>
                    <p>{number.format(Math.round(current.feelslike_c))} °C</p>
                </div>

                <div className="flex min-w-0 flex-col items-center gap-2 md:gap-1">
                    <p className="text-gray-700/75 dark:text-gray-300/75">{text.wind}</p>
                    <p>{number.format(current.wind_kph)} km/h</p>
                </div>

                <div className="flex min-w-0 flex-col items-center gap-2 md:gap-1">
                    <p className="text-gray-700/75 [overflow-wrap:anywhere] dark:text-gray-300/75">{text.humidity}</p>
                    <p>{number.format(current.humidity)} %</p>
                </div>
            </div>
        </Card>
    );
}
