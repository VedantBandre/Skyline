import { useLanguage } from "../../i18n";
import Card from "../cards/Card";
import { Skeleton } from "../ui/skeleton";

export function DailySkeleton() {
    const { text } = useLanguage();

    return (
        <Card title={text.dailyForecast} className="grow" childrenClassName="grid grow gap-1">
            {Array.from({ length: 3 }, (_, index) => (
                <div className="daily-forecast-row" key={index}>
                    <Skeleton className="h-4 w-12" />
                    <Skeleton className="size-8" />
                    <Skeleton className="h-4 w-6 justify-self-end" />
                    <div className="temperature-range">
                        <Skeleton className="h-4 w-6 justify-self-end" />
                        <Skeleton className="h-2 w-full" />
                        <Skeleton className="h-4 w-6" />
                    </div>
                </div>
            ))}
        </Card>
    );
}
