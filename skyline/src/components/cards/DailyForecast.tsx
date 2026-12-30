import Card from "./Card";
import { useLanguage } from "../../i18n";
import { useWeather } from "../../lib/useWeather";
import WeatherIcon from "../WeatherIcon";
import type { Coords } from "../../types";

type Props = {
  coords: Coords;
};

export default function DailyForecast({ coords }: Props) {
  const { data } = useWeather(coords);
  const { locale, text } = useLanguage();
  const weekdayOptions = { weekday: "long", timeZone: "UTC" } as const;
  const number = new Intl.NumberFormat(locale, { useGrouping: false });

  const temps = data.forecast.forecastday.flatMap((day) => [
    day.day.mintemp_c,
    day.day.maxtemp_c,
  ]);

  const minTemp = Math.min(...temps);
  const maxTemp = Math.max(...temps);
  const range = maxTemp - minTemp || 1; // avoid division by 0

  return (
    <Card
      title={text.dailyForecast}
      className="grow"
      childrenClassName="grid grow gap-1"
    >
      {data.forecast.forecastday.map((day) => (
        <div
          key={day.date}
          className="daily-forecast-row"
        >

          {/* Day */}
          <time className="font-medium [overflow-wrap:anywhere]" dateTime={day.date}>
            {new Date(day.date + "T00:00:00Z").toLocaleDateString(locale, weekdayOptions)}
          </time>

          {/* Icon */}
          <WeatherIcon src={day.day.condition.icon} alt={day.day.condition.text} />

          {/* Avg temp */}
          <p className="text-right font-mono text-sm whitespace-nowrap">
            {number.format(Math.round(day.day.avgtemp_c))}°C
          </p>

          {/* Temperature range graph */}
          <div className="temperature-range">
            {/* Min temp */}
            <span className="text-right font-mono text-sm whitespace-nowrap text-gray-500 dark:text-gray-400">
              {number.format(Math.round(day.day.mintemp_c))}°C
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
              {number.format(Math.round(day.day.maxtemp_c))}°C
            </span>
          </div>
        </div>
      ))}
    </Card>
  );
}