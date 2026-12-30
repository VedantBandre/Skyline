import {
    CircleQuestionMark,
    Cloud,
    CloudDrizzle,
    CloudFog,
    CloudHail,
    CloudLightning,
    CloudMoon,
    CloudMoonRain,
    CloudRain,
    CloudSnow,
    CloudSun,
    CloudSunRain,
    Cloudy,
    Moon,
    Snowflake,
    Sun,
    Wind,
    type LucideIcon,
} from "lucide-react";
import { getConditionIcon, type ConditionIcon } from "../lib/conditions";
import { cn } from "@/lib/utils";

const icons = {
    sun: Sun,
    moon: Moon,
    cloudSun: CloudSun,
    cloudMoon: CloudMoon,
    cloud: Cloud,
    cloudy: Cloudy,
    fog: CloudFog,
    wind: Wind,
    cloudSunRain: CloudSunRain,
    cloudMoonRain: CloudMoonRain,
    drizzle: CloudDrizzle,
    rain: CloudRain,
    freezing: Snowflake,
    snow: CloudSnow,
    ice: CloudHail,
    thunder: CloudLightning,
    unknown: CircleQuestionMark,
} satisfies Record<ConditionIcon, LucideIcon>;

type Props = {
    code: number;
    isDay: boolean;
    className?: string;
};

export default function WeatherIcon({ code, isDay, className }: Props) {
    const Icon = icons[getConditionIcon(code, isDay)];
    return <Icon className={cn("size-8 shrink-0", className)} aria-hidden="true" focusable="false" />;
}
