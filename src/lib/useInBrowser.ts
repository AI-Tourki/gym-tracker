import { useSyncExternalStore } from "react";

const subscribeNothing = () => () => {};

// false on the server, true in the browser: "today" and date formatting depend on the user's
// time zone and locale, so render them only in the browser to avoid a hydration mismatch
export const useInBrowser = () => useSyncExternalStore(subscribeNothing, () => true, () => false);
