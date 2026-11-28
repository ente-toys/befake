// A freshly scheduled frame can carry a timestamp just before the effect that
// scheduled it. Background/throttled frames must not skip a whole story either.
export function advancePlayback(elapsed: number, frameDelta: number, duration: number, loop = false) {
  const next = Math.max(0, elapsed) + Math.max(0, Math.min(100, frameDelta));
  return loop ? next % duration : Math.min(duration, next);
}
