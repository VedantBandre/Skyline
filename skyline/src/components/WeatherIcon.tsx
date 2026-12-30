import { cn } from "@/lib/utils";

type Props = {
    src: string;
    className?: string;
    alt?: string;
};

export default function WeatherIcon({ src, className, alt = "" }: Props) {
    return (
        <div>
            <img className={cn("size-8", className)} src={`https:${src}`} alt={alt} />
        </div>
    );
}
