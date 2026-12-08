import Card from "../cards/Card";
import { Skeleton } from "../ui/skeleton";

export function AdditionalInfoSkeleton() {
    return (
        <Card title="Zusatzinfo" className="@container" childrenClassName="weather-details">
            {Array.from({ length: 4 }, (_, index) => (
                <div className="weather-detail" key={index}>
                    <div className="flex min-w-0 items-center gap-2">
                        <Skeleton className="size-8 shrink-0" />
                        <Skeleton className="h-4 w-24" />
                    </div>
                    <Skeleton className="h-4 w-6 shrink-0" />
                </div>
            ))}
        </Card>
    );
}
