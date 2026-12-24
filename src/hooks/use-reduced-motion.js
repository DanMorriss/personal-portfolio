import { useMediaQuery } from "./use-media-query";

/** Whether they'd rather things didn't move. */
export const useReducedMotion = () =>
  useMediaQuery("(prefers-reduced-motion: reduce)");
