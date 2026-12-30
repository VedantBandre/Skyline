import { useState } from "react";

// A blocked or full storage area should never disable the controls.
export function usePreference<T extends string>(
  name: string,
  initial: T,
  valid: (value: string) => boolean,
): [T, (next: T) => void] {
  const key = "skyline." + name;
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved && valid(saved)) return saved as T;
    } catch { /* Session-only preferences */ }
    return initial;
  });

  return [value, (next) => {
    setValue(next);
    try {
      localStorage.setItem(key, next);
    } catch { /* Keep the in-memory preference */ }
  }];
}
