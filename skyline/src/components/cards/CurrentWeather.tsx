import { useSuspenseQuery } from "@tanstack/react-query";
import { getWeather } from "../../api";
import WeatherIcon from "../WeatherIcon";
import Card from "./Card";
import type { Coords } from "../../types";

type Props = {
    coords : Coords
}

export default function CurrentWeather ({ coords } : Props) {

    const { data } = useSuspenseQuery({
    queryKey: ["weather", coords],
    queryFn: () => getWeather({ lat: coords.lat, lon: coords.lon }),
    });

    return (
        <Card 
        title="Aktuelles Wetter"
        childrenClassName="flex flex-1 flex-col items-center justify-between">
        
        <div className="flex flex-col items-center pb-2 md:pb-4.5 pt-4">
            <h2 className="text-4xl font-semibold text-center pt-2">
                {Math.round(data.current.temp_c)}<span className="inline-block w-1"></span>°C
            </h2>
            <WeatherIcon src={data.current.condition.icon} className="size-30 md:size-24"/>
            <h3 className="text-center text-2xl font-medium capitalize">
                {data.current.condition.text}
            </h3>
        </div>

        <div className="grid w-full grid-cols-3 gap-1 px-2 pb-2 pt-6 text-center text-sm md:pt-3">
            <div className="flex-1 flex flex-col items-center md:gap-1 gap-2">
                <p className="text-gray-700/75 dark:text-gray-300/75">Gefühlt wie</p>
                <p>{Math.round(data.current.feelslike_c)}<span className="inline-block w-1"></span>°C</p>
            </div>
            
            <div className="flex-1 flex flex-col items-center gap-2 md:gap-1">
                <p className="text-gray-700/75 dark:text-gray-300/75">Wind</p>
                <p>{data.current.wind_kph}<span className="inline-block w-1"></span>km/h</p>
            </div>
            
            <div className="flex-1 flex flex-col items-center md:gap-1 gap-2">
                <p className="text-gray-700/75 dark:text-gray-300/75">Feuchtigkeit</p>
                <p>{data.current.humidity}<span className="inline-block w-1"></span>%</p>
            </div>
        </div>
        </Card>
    )
}

