import { z } from "zod";

// Validate the fields the dashboard uses. Extra provider fields are ignored.
const ConditionSchema = z.object({
  code: z.number(),
});

const LocationSchema = z.object({
  name: z.string(),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
  tz_id: z.string().refine(zone => {
    try {
      new Intl.DateTimeFormat("en", { timeZone: zone });
      return true;
    } catch {
      return false;
    }
  }),
});

const CurrentSchema = z.object({
  last_updated_epoch: z.number(),
  temp_c: z.number(),
  is_day: z.number(),
  condition: ConditionSchema,
  wind_kph: z.number(),
  wind_degree: z.number(),
  wind_dir: z.string(),
  pressure_mb: z.number(),
  humidity: z.number(),
  cloud: z.number(),
  feelslike_c: z.number(),
  dewpoint_c: z.number(),
  vis_km: z.number(),
  uv: z.number(),
});

const HourSchema = z.object({
  time_epoch: z.number(),
  temp_c: z.number(),
  is_day: z.number(),
  condition: ConditionSchema,
  precip_mm: z.number(),
  chance_of_rain: z.number(),
  chance_of_snow: z.number(),
  gust_kph: z.number(),
  // An unavailable pin reading should only leave a gap in its own chart.
  humidity: z.number().nullish(),
  cloud: z.number().nullish(),
  feelslike_c: z.number().nullish(),
  dewpoint_c: z.number().nullish(),
  vis_km: z.number().nullish(),
  uv: z.number().nullish(),
});

const AstroSchema = z.object({
  sunrise: z.string(),
  sunset: z.string(),
});

const DaySchema = z.object({
  maxtemp_c: z.number(),
  mintemp_c: z.number(),
  daily_chance_of_rain: z.number(),
  daily_chance_of_snow: z.number(),
  condition: ConditionSchema,
});

const ForecastDaySchema = z.object({
  date: z.iso.date(),
  day: DaySchema,
  astro: AstroSchema,
  hour: z.array(HourSchema),
});

export const weatherSchema = z.object({
  location: LocationSchema,
  current: CurrentSchema,
  forecast: z.object({ forecastday: z.array(ForecastDaySchema).min(1) }),
});

export type WeatherForecast = z.infer<typeof weatherSchema>;
