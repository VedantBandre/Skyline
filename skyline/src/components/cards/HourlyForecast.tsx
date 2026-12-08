import { useSuspenseQuery } from "@tanstack/react-query";
import { getWeather } from "../../api";
import Card from "./Card";
import WeatherIcon from "../WeatherIcon";
import type { Coords } from "../../types";

type Props = {
    coords : Coords
}

const formatHour = (hourStr: string) => {
    const date = new Date(hourStr.replace(/-/g, "/"));
    const options: Intl.DateTimeFormatOptions = {
        hour: "numeric",
        minute: "numeric",
    };
    return date.toLocaleTimeString("de-DE", options);
};

export default function HourlyForecast({ coords }: Props) {

    const { data } = useSuspenseQuery({
    queryKey: ["weather", coords],
    queryFn: () => getWeather({ lat: coords.lat, lon: coords.lon }),
    });

    return (
        <Card title="24-Stunden Vorhersage">
            <div className="hourly-forecast" tabIndex={0} role="region" aria-label="Stündliche Vorhersage">
                {data.forecast.forecastday[0].hour.map(hour => (
                    <div key={hour.time} className="hourly-forecast-item">
                        <p>{formatHour(hour.time)}</p>
                        <WeatherIcon className="2xl:size-16" src={hour.condition.icon} />
                        <p>{Math.round(hour.temp_c)} °C</p>
                        <p className="min-h-10 text-sm capitalize">{hour.condition.text}</p>
                    </div>
                ))}
            </div>
        </Card>
    )
    
}