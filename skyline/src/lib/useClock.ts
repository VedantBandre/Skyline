import { useEffect, useState } from "react";
import type { WeatherForecast } from "../schemas/weatherSchema";
import { faviconScene } from "./favicon";

export function useClock(weather?: WeatherForecast) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    let timer: number;
    function tick() {
      window.clearTimeout(timer);
      const time = Date.now();
      // Keep the tab icon current without rendering the dashboard in the background.
      const scene = weather ? faviconScene(weather, time) : "sunset";
      const href = `/favicons/${scene}.png`;
      if (icon && icon.getAttribute("href") !== href) icon.href = href;
      if (!document.hidden) setNow(time);
      timer = window.setTimeout(tick, 60000 - time % 60000);
    }
    tick();
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [weather]);
  return now;
}
