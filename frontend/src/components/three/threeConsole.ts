import * as THREE from "three";

// three r183 deprecates THREE.Clock, and @react-three/fiber 9 constructs one
// per canvas for its render loop. This app never creates a Clock itself, and
// fiber exposes no way to inject a THREE.Timer, so the deprecation is logged by
// a dependency we cannot change. Forward three's console output untouched and
// drop only that one line. Delete this module once fiber uses a Timer.
const CLOCK_DEPRECATION =
  "THREE.Clock: This module has been deprecated. Please use THREE.Timer instead.";

type ConsoleFn = (
  type: "log" | "warn" | "error",
  message: string,
  ...params: unknown[]
) => void;

// setConsoleFunction exists in three r183+ but is missing from @types/three, so
// read it through a narrow cast instead of augmenting the global module.
const setConsoleFunction = (
  THREE as unknown as { setConsoleFunction?: (fn: ConsoleFn | null) => void }
).setConsoleFunction;

setConsoleFunction?.((type, message, ...params) => {
  if (message === CLOCK_DEPRECATION) return;
  console[type](message, ...params);
});
