import { useLanguage } from "../i18n";
import Card from "./cards/Card";
import { Skeleton } from "./ui/skeleton";

export function ForecastSkeleton() {
  const { text } = useLanguage();
  return (
    <>
      <span className="sr-only" role="status">{text.loading}</span>
      <Card title={text.currentWeather} className="current">
        <Skeleton className="my-auto h-20 w-1/2" />
        <Skeleton className="h-14 w-full" />
      </Card>
      <Card title={text.hourlyForecast} className="hourly">
        <div className="mt-4 flex gap-2">
          {Array.from({ length: 5 }, (_, i) => <Skeleton className="h-36 flex-1" key={i} />)}
        </div>
        <Skeleton className="mt-4 h-10 w-3/4" />
      </Card>
      <Card title={text.dailyForecast} className="daily">
        {[1, 2, 3].map(i => <Skeleton className="mt-4 h-6 w-full" key={i} />)}
      </Card>
      <Card title={text.additionalInfo} className="details">
        <Skeleton className="mt-4 h-12 w-full" />
      </Card>
    </>
  );
}
