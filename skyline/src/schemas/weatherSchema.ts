import { z } from "zod/mini";

// Validate the fields the dashboard uses. Extra provider fields are ignored.
const ConditionSchema = z.object({
  code: z.number(),
});

const LocationSchema = z.object({
  name: z.string(),
  lat: z.number().check(z.gte(-90), z.lte(90)),
  lon: z.number().check(z.gte(-180), z.lte(180)),
  tz_id: z.string().check(z.refine(zone => {
    try {
      new Intl.DateTimeFormat("en", { timeZone: zone });
      return true;
    } catch {
      return false;
    }
  })),
});

const detailFields = {
  // A missing detail should not invalidate the entire forecast.
  gust_kph: z.nullish(z.number()),
  wind_kph: z.nullish(z.number()),
  wind_degree: z.nullish(z.number()),
  wind_dir: z.nullish(z.string()),
  pressure_mb: z.nullish(z.number()),
  cloud: z.nullish(z.number()),
  dewpoint_c: z.nullish(z.number()),
  vis_km: z.nullish(z.number()),
  uv: z.nullish(z.number()),
};

const CurrentSchema = z.object({
  last_updated_epoch: z.number(),
  temp_c: z.number(),
  is_day: z.number(),
  condition: ConditionSchema,
  precip_mm: z.nullish(z.number()),
  humidity: z.number(),
  feelslike_c: z.number(),
  ...detailFields,
});

const HourSchema = z.object({
  time_epoch: z.number(),
  temp_c: z.number(),
  is_day: z.number(),
  condition: ConditionSchema,
  precip_mm: z.number(),
  chance_of_rain: z.number(),
  chance_of_snow: z.number(),
  ...detailFields,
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
  forecast: z.object({ forecastday: z.array(ForecastDaySchema).check(z.minLength(1)) }),
});

export type WeatherForecast = z.infer<typeof weatherSchema>;
