import type { Coords } from "../types";

export const cities = [
  "New York", "Reykjavik", "Lisbon", "London", "Madrid", "Paris", "Rome",
  "Berlin", "Saarbrücken", "Oslo", "Stockholm", "Copenhagen", "Helsinki",
  "Istanbul", "Moscow", "Dubai", "Mumbai", "Bangkok", "Singapore", "Hong Kong",
  "Shanghai", "Beijing", "Manila", "Seoul", "Tokyo", "Sydney", "Melbourne",
];

export function pinFromLocation(value: string): Coords | undefined {
  if (!/^-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?$/.test(value)) return;
  const [lat, lon] = value.split(",").map(Number);
  if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) return { lat, lon };
}

export function validLocation(value: string) {
  return cities.includes(value) || !!pinFromLocation(value);
}
