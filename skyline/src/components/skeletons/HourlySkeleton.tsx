import { useLanguage } from "../../i18n";
import Card from "../cards/Card";
import { Skeleton } from "../ui/skeleton";

export function HourlySkeleton() {
    const { text } = useLanguage();

    return (
        <Card title={text.hourlyForecast}>
            <div className="hourly-forecast overflow-hidden">
                {Array.from({ length: 15 }, (_, index) => (
                    <div className="hourly-forecast-item" key={index}>
                        <Skeleton className="h-5 w-10" />
                        <Skeleton className="size-8 2xl:size-16" />
                        <Skeleton className="h-5 w-8" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                ))}
            </div>
        </Card>
    );
}
