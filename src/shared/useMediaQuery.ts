import { useSyncExternalStore } from "react";

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => matchMedia(query).matches,
  );
}

/** 平板以上；條件需與 tablet.css 一致。橫放手機高度不足，不算平板 */
export const TABLET = "(min-width: 700px) and (min-height: 600px)";
