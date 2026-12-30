import { useLanguage } from "../../i18n";
import Card from "../cards/Card";
import { Skeleton } from "../ui/skeleton";

export function AdditionalInfoSkeleton() {
    const { text } = useLanguage();

    return (
        <Card title={text.additionalInfo} className="@container" childrenClassName="weather-details">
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
