import type Lenis from "lenis";

// Lets other components (like the journey nav) reach the smooth-scroll instance
export const lenisStore = { instance: null as Lenis | null };