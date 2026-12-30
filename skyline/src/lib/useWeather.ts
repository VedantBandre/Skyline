import { useSuspenseQuery } from "@tanstack/react-query";
import { getWeather } from "../api";
import { useLanguage } from "../i18n";
import type { Coords } from "../types";

export function useWeather(coords: Coords) {
    const { language } = useLanguage();

    return useSuspenseQuery({
        queryKey: ["weather", coords, language],
        queryFn: () => getWeather(coords, language),
    });
}
