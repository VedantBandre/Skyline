import { precipitationType } from "./conditions.ts";

// The track spans the local three-day range. The colors always refer to °C.
const stops = [
  [0, "ice"], [7, "cool"], [14, "mild"], [20, "mild"],
  [25, "warm"], [32, "hot"], [40, "extreme"],
] as const;

export function temperatureFill(low: number, high: number, code: number) {
  const precipitation = precipitationType(code);
  if (precipitation === "snow" || precipitation === "freezing") {
    return "linear-gradient(to right, var(--temp-ice), var(--temp-frost))";
  }

  // Stops outside the painted interval keep the same temperature the same
  // color across days. A constant temperature still gets a visible marker.
  const span = Math.max(high - low, 0.1);
  const colors = stops.map(([degrees, tone]) => {
    const color = precipitation === "rain" && tone === "cool" ? "rain" : tone;
    return `var(--temp-${color}) ${(degrees - low) / span * 100}%`;
  });
  return `linear-gradient(to right, ${colors.join(", ")})`;
}
