import { useQuery } from "@tanstack/react-query";
import DailyForecast from "./components/cards/DailyForecast";
import HourlyForecast from "./components/cards/HourlyForecast";
import CurrentWeather from "./components/cards/CurrentWeather";
import AdditionalInfo from "./components/cards/AdditionalInfo";
import Map from "./components/Map";
import { Suspense, useEffect, useState } from "react";
import type { Coords } from "./types";
import { LocationDropdown } from "./components/dropdowns/LocationDropdown";
import { getGeoCode } from "./api";
import { MapTypeDropdown } from "./components/dropdowns/MapTypeDropDown";
import MapLegend from "./components/MapLegend";
import { CurrentSkeleton } from "./components/skeletons/CurrentSkeleton";
import { HourlySkeleton } from "./components/skeletons/HourlySkeleton";
import { DailySkeleton } from "./components/skeletons/DailySkeleton";
import { AdditionalInfoSkeleton } from "./components/skeletons/AdditionalInfoSkeleton";

import LightDarkToggle from "./components/LightDarkToggle";
import LanguageToggle from "./components/LanguageToggle";
import { LanguageContext, type Language } from "./i18n";

function App() {
  const [ coordinates, setCoords ] = useState<Coords>({ lat: 49.2333, lon: 7.0 })
  const [ location, setLocation ] = useState("Saarbrücken")
  const [ mapType, setMapType ] = useState('tmp2m')
  const [language, setLanguage] = useState<Language>("de");

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const { data } = useQuery({
    queryKey : ['geocode', location],
    queryFn: () => getGeoCode(location),
    enabled: location !== 'custom'
  })

  const onMapClick = (lat:number, lon:number) => {
    setCoords({ lat, lon })
    setLocation('custom')
  }

  const coords =  location === 'custom'
    ? coordinates
    : data
    ? { lat: data.location.lat, lon: data.location.lon }
    : coordinates;

  return (
    <LanguageContext.Provider value={language}>
      <div className="flex flex-col gap-3 p-2">
        <header className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 px-2 py-1 md:grid-cols-[1fr_auto_1fr]">
          <h1 className="col-start-1 row-start-1 text-2xl font-medium tracking-tight text-gray-900 dark:text-white/90">
            Skyline
          </h1>

          <div className="col-span-full row-start-2 grid w-full max-w-[26rem] grid-cols-2 gap-2 justify-self-center md:col-span-1 md:col-start-2 md:row-start-1">
            <LocationDropdown location={location} setLocation={setLocation} />
            <MapTypeDropdown mapType={mapType} setMapType={setMapType} />
          </div>

          <div className="col-start-2 row-start-1 flex gap-2 justify-self-end md:col-start-3">
            <LightDarkToggle />
            <LanguageToggle onChange={setLanguage} />
          </div>
        </header>

        <main className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,3fr)_minmax(0,4fr)] 2xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_minmax(0,2fr)]">
          <div className="relative z-0 col-span-full h-[clamp(16rem,42svh,32rem)]">
            <Map coords={coords} onMapClick={onMapClick} mapType={mapType} />
            <MapLegend mapType={mapType} />
          </div>

          <div className="order-1 grid min-w-0">
            <Suspense fallback={<CurrentSkeleton />}>
              <CurrentWeather coords={coords} />
            </Suspense>
          </div>

          <div className="order-2 grid min-w-0 md:order-3 md:col-span-full 2xl:order-2 2xl:col-span-1">
            <Suspense fallback={<HourlySkeleton />}>
              <HourlyForecast coords={coords} />
            </Suspense>
          </div>

          <div className="order-3 flex min-w-0 flex-col gap-3 md:order-2 2xl:order-3">
            <Suspense fallback={<DailySkeleton />}>
              <DailyForecast coords={coords} />
            </Suspense>
            <Suspense fallback={<AdditionalInfoSkeleton />}>
              <AdditionalInfo coords={coords} />
            </Suspense>
          </div>
        </main>
      </div>
    </LanguageContext.Provider>
  )
}

export default App
