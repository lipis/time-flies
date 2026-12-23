import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// False on the server and during hydration, true right after. For anything that
// depends on the visitor's time zone or browser, which the server can't know.
export const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
