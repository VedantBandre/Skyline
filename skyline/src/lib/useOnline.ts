import { onlineManager } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";

// Use the same connection events that pause and resume forecast requests.
export function useOnline() {
  return useSyncExternalStore(onlineManager.subscribe, () => onlineManager.isOnline());
}
