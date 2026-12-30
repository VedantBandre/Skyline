import { useLanguage } from "../../i18n";
import { temperatureFill } from "../../lib/temperatureRange";
import { localDate } from "../../lib/forecast";
import { getCondition } from "../../lib/conditions";
import type { WeatherForecast } from "../../schemas/weatherSchema";
import Precipitation from "../Precipitation";
import WeatherIcon from "../WeatherIcon";
import Card from "./Card";

export default function DailyForecast({ data, now }: { data: WeatherForecast; now: number }) {
  const { locale, text, language } = useLanguage();
  // The last successful forecast can outlive local midnight while the app is asleep.
  const todayDate = localDate(now / 1000, data.location.tz_id);
  const days = data.forecast.forecastday.filter(day => day.date >= todayDate);
  if (!days.length) {
    return <Card title={text.dailyForecast} className="daily"><p>{text.noDays}</p></Card>;
  }
  const today = Date.parse(todayDate);
  const min = Math.min(...days.map(({ day }) => day.mintemp_c));
  const max = Math.max(...days.map(({ day }) => day.maxtemp_c));
  const range = max - min;
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });

  return (
    <Card title={text.dailyForecast} className="daily">
      <div className="daily-rows">
        {days.map(({ date, day }) => {
          const offset = (Date.parse(date) - today) / 86_400_000;
          const label = [text.today, text.tomorrow][offset] ?? weekday.format(new Date(date));
          const condition = getCondition(day.condition.code, true, language);
          const middle = (day.mintemp_c + day.maxtemp_c) / 2;
          const center = range ? (middle - min) / range * 100 : 50;
          const width = range ? (day.maxtemp_c - day.mintemp_c) / range * 100 : 0;
          return (
            <div className="daily-forecast-row" key={date}>
              <time dateTime={date}>{label}</time>
              <span title={condition.full}>
                <WeatherIcon code={day.condition.code} isDay className="size-6" />
                <span className="sr-only">{condition.full}</span>
              </span>
              <Precipitation rain={day.daily_chance_of_rain} snow={day.daily_chance_of_snow} />
              <span className="daily-low">
                <span className="sr-only">{text.low} </span>{Math.round(day.mintemp_c)}°
              </span>
              <span className="temperature-range" aria-hidden>
                <span style={{
                  background: temperatureFill(day.mintemp_c, day.maxtemp_c, day.condition.code),
                  // Keep even a 4px single-temperature marker on its track.
                  left: `clamp(2px, ${center}%, 100% - 2px)`,
                  width: width + "%",
                }} />
              </span>
              <span>
                <span className="sr-only">{text.high} </span>{Math.round(day.maxtemp_c)}°
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
