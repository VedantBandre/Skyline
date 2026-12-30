import Card from "./Card";
import WeatherIcon from "../WeatherIcon";
import { useLanguage } from "../../i18n";
import { useWeather } from "../../lib/useWeather";
import type { Coords } from "../../types";

type Props = {
    coords: Coords;
};

export default function HourlyForecast({ coords }: Props) {
    const { data } = useWeather(coords);
    const { locale, text } = useLanguage();
    const timeOptions = { hour: "2-digit", minute: "2-digit", timeZone: "UTC" } as const;
    const number = new Intl.NumberFormat(locale, { useGrouping: false });

    return (
        <Card title={text.hourlyForecast}>
            <div className="hourly-forecast" tabIndex={0} role="region" aria-label={text.hourlyForecastRegion}>
                {data.forecast.forecastday[0].hour.map(hour => (
                    <div key={hour.time} className="hourly-forecast-item">
                        {/* The API supplies city-local time without an offset. Formatting in UTC preserves it. */}
                        <time dateTime={hour.time.replace(" ", "T")}>
                            {new Date(hour.time.replace(" ", "T") + "Z").toLocaleTimeString(locale, timeOptions)}
                        </time>
                        <WeatherIcon className="2xl:size-16" src={hour.condition.icon} />
                        <p>{number.format(Math.round(hour.temp_c))} °C</p>
                        <p className="min-h-10 max-w-full text-sm [overflow-wrap:anywhere]">{hour.condition.text}</p>
                    </div>
                ))}
            </div>
        </Card>
    );
}
