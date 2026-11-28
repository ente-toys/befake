export type GestureAxis = 'pending' | 'horizontal' | 'vertical';

// Once a gesture becomes a scroll, drifting sideways must not turn it into a reply.
export function gestureAxis(dx: number, dy: number, axis: GestureAxis): GestureAxis {
  if (axis !== 'pending' || Math.hypot(dx, dy) < 10) return axis;
  return Math.abs(dx) > Math.abs(dy) * 1.2 ? 'horizontal' : 'vertical';
}

export function tabSwipeStep(dx: number, elapsed: number, axis: GestureAxis, width: number) {
  if (axis !== 'horizontal') return 0;
  const distance = Math.abs(dx), threshold = Math.max(48, Math.min(90, width * .2));
  if (distance < threshold && !(distance >= 32 && distance / Math.max(1, elapsed) > .5)) return 0;
  return dx < 0 ? 1 : -1;
}

export function reelSwipeStep(dy: number, elapsed: number, axis: GestureAxis, height: number) {
  if (axis !== 'vertical') return 0;
  const distance = Math.abs(dy), threshold = Math.max(40, Math.min(48, height * .07));
  if (distance < threshold && !(distance >= 28 && distance / Math.max(1, elapsed) > .5)) return 0;
  return dy < 0 ? 1 : -1;
}

export type ReelWheel = {
  delta: number; at: number; consumed: boolean; sign: number; magnitude: number;
  peak: number; low: number; rising: number; riseDistance: number; started: number;
};
export function createReelWheel(): ReelWheel {
  return { delta: 0, at: 0, consumed: false, sign: 0, magnitude: 0, peak: 0, low: 0, rising: 0, riseDistance: 0, started: 0 };
}
// Wheel events have no portable finger-up signal. Keep decaying momentum in its
// original gesture, but accept a new impulse without waiting for the tail to end.
export function reelWheelStep(previous: ReelWheel, delta: number, now: number, blocked = false) {
  if (!Number.isFinite(delta) || delta === 0) return { next: previous, direction: 0 };
  const magnitude = Math.abs(delta), sign = Math.sign(delta);
  const rising = magnitude > previous.magnitude + 1 ? previous.rising + 1
    : previous.rising && magnitude >= previous.magnitude ? previous.rising + 1 : 0;
  const riseDistance = rising ? previous.riseDistance + magnitude : 0;
  const renewed = previous.consumed && now - previous.started > 80
    && previous.low <= previous.peak * .4 && magnitude >= Math.max(8, previous.low * 2)
    && (rising >= 2 && magnitude - previous.low >= 6 || magnitude >= Math.max(36, previous.peak * .65));
  const reversed = magnitude >= 4 && previous.sign !== 0 && sign !== previous.sign;
  const fresh = now - previous.at > 100 || reversed || renewed;
  const next: ReelWheel = {
    delta: fresh ? (renewed && !reversed ? sign * (riseDistance - magnitude) : 0) : previous.delta,
    at: now, consumed: fresh ? false : previous.consumed,
    sign: fresh || !previous.consumed ? sign : previous.sign, magnitude,
    peak: fresh ? magnitude : Math.max(previous.peak, magnitude),
    low: fresh || magnitude >= previous.peak ? magnitude : Math.min(previous.low, magnitude),
    rising: fresh ? 0 : rising, riseDistance: fresh ? 0 : riseDistance,
    started: fresh ? now : previous.started,
  };
  if (blocked) next.consumed = true;
  if (next.consumed) return { next, direction: 0 };
  next.delta += delta;
  const direction = Math.abs(next.delta) >= 36 ? Math.sign(next.delta) : 0;
  if (direction) { next.consumed = true; next.delta = 0; }
  return { next, direction };
}

export function sheetRelease(delta: number, elapsed: number, expanded: boolean, expandable: boolean) {
  if (delta > 90 || delta > 25 && delta / Math.max(1, elapsed) > .55) return expanded ? 'collapse' : 'close';
  if (delta < -45 && expandable) return 'expand';
  return 'restore';
}

export type SheetTouch = { x: number; y: number; axis: GestureAxis };
export function moveSheetTouch(start: SheetTouch | null, point: { x: number; y: number; count: number; cancelable: boolean }) {
  if (!start) return { kind: 'ignore' as const };
  const delta = point.y - start.y, axis = gestureAxis(point.x - start.x, delta, start.axis);
  if (point.count !== 1 || axis === 'horizontal' || delta < -10) return { kind: 'cancel' as const };
  if (axis !== 'vertical' || delta <= 0) return { kind: 'pending' as const, axis };
  if (!point.cancelable) return { kind: 'cancel' as const };
  return { kind: 'drag' as const, axis, delta };
}

export function viewportLayout(input: {
  layoutHeight: number; visualHeight: number; offsetTop: number; restingHeight: number;
  focused: boolean; wasOpen: boolean;
}) {
  const { layoutHeight, visualHeight, restingHeight, focused, wasOpen } = input;
  const threshold = Math.min(150, Math.max(80, restingHeight * .2));
  const keyboardOpen = (focused || wasOpen) && Math.max(layoutHeight, restingHeight) - visualHeight > threshold;
  return { height: visualHeight, top: Math.max(0, input.offsetTop), keyboardOpen };
}
