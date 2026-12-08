import Card from "./Card";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getWeather } from "../../api";
import WeatherIcon from "../WeatherIcon";
import type { Coords } from "../../types";

type Props = {
  coords: Coords;
};

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr.replace(/-/g, "/"));
  const options: Intl.DateTimeFormatOptions = {
    weekday: "long",
  };
  return date.toLocaleString("de-DE", options);
};

export default function DailyForecast({ coords }: Props) {
  const { data } = useSuspenseQuery({
    queryKey: ["weather", coords],
    queryFn: () => getWeather({ lat: coords.lat, lon: coords.lon }),
  });

  // 🔹 Compute global min/max for scaling
  const temps = data.forecast.forecastday.flatMap((day) => [
    day.day.mintemp_c,
    day.day.maxtemp_c,
  ]);

  const minTemp = Math.min(...temps);
  const maxTemp = Math.max(...temps);
  const range = maxTemp - minTemp || 1; // avoid division by 0

  return (
    <Card
      title="Tägliche Vorhersage"
      className="grow"
      childrenClassName="grid grow gap-1"
    >
      {data.forecast.forecastday.map((day) => (
        <div
          key={day.date}
        className="daily-forecast-row">

          {/* Day */}
          <p className="font-medium">
            {formatDate(day.date)}
          </p>

          {/* Icon */}
          <WeatherIcon src={day.day.condition.icon} />

          {/* Avg temp */}
          <p className="text-right font-mono text-sm whitespace-nowrap">
            {Math.round(day.day.avgtemp_c)}°C
          </p>

          {/* Temperature range graph */}
          <div className="temperature-range">
            {/* Min temp */}
            <span className="text-right font-mono text-sm whitespace-nowrap text-gray-500 dark:text-gray-400">
              {Math.round(day.day.mintemp_c)}°C
            </span>

            {/* Graph */}
            <div className="relative h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
              {/* Range bar */}
              <div
                className="absolute h-full rounded-full bg-gradient-to-r from-cyan-400 via-yellow-300 to-orange-400 transition-all duration-500"
                style={{
                  left: `${
                    ((day.day.mintemp_c - minTemp) / range) * 100
                  }%`,
                  width: `${
                    ((day.day.maxtemp_c - day.day.mintemp_c) / range) *
                    100
                  }%`,
                }}
              />

              {/* Avg temp marker */}
              <div
                className="absolute top-1/2 -translate-y-1/2 w-2 h-2 bg-white border border-gray-400 rounded-full"
                style={{
                  left: `${
                    ((day.day.avgtemp_c - minTemp) / range) * 100
                  }%`,
                }}
              />
            </div>

            {/* Max temp */}
            <span className="text-left font-mono text-sm whitespace-nowrap text-gray-500 dark:text-gray-400">
              {Math.round(day.day.maxtemp_c)}°C
            </span>
          </div>
        </div>
      ))}
    </Card>
  );
}