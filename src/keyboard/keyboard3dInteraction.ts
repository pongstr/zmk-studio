import { createContext, useContext } from "react";

export const KeyPointerContext = createContext<(() => void) | null>(null);

export function useMarkKeyPointer() {
  return useContext(KeyPointerContext);
}
