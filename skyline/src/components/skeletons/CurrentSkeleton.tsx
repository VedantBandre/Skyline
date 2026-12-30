import { useLanguage } from "../../i18n";
import Card from "../cards/Card";
import { Skeleton } from "../ui/skeleton";

export function CurrentSkeleton() {
    const { text } = useLanguage();

    return (
        <Card title={text.currentWeather} childrenClassName="flex flex-1 flex-col items-center justify-between">
            <div className="flex flex-col items-center pb-2 pt-4 md:pb-4.5">
                <Skeleton className="mt-2 h-10 w-22.5" />
                <Skeleton className="size-30 rounded-full md:size-24" />
                <Skeleton className="h-8 w-28" />
            </div>
            <div className="grid w-full grid-cols-3 gap-1 px-2 pb-2 pt-6 text-center text-sm md:pt-3">
                {[text.feelsLike, text.wind, text.humidity].map(label => (
                    <div className="flex min-w-0 flex-col items-center gap-2 md:gap-1" key={label}>
                        <span className="text-gray-700/75 [overflow-wrap:anywhere] dark:text-gray-300/75">{label}</span>
                        <Skeleton className="h-5 w-12" />
                    </div>
                ))}
            </div>
        </Card>
    );
}
