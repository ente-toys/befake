'use client';
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { gestureAxis, tabSwipeStep, viewportLayout, type GestureAxis } from '../_lib/mobile';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowLeft02Icon } from '@hugeicons/core-free-icons';

export function isTextInput(element: Element | null): element is HTMLInputElement | HTMLTextAreaElement {
  return element instanceof HTMLTextAreaElement || element instanceof HTMLInputElement && !['button', 'checkbox', 'radio', 'range', 'submit'].includes(element.type);
}

// Scroll only the intended panel. scrollIntoView can also pan Safari's page behind it.
export function revealWithin(container: HTMLElement | null, target: HTMLElement | null, center = false) {
  if (!container || !target || !container.contains(target)) return;
  const area = container.getBoundingClientRect(), item = target.getBoundingClientRect();
  const delta = center ? item.top - area.top - (area.height - item.height) / 2
    : item.bottom > area.bottom ? item.bottom - area.bottom + 8 : item.top < area.top ? item.top - area.top - 8 : 0;
  if (delta) container.scrollTop += delta;
}

export function keepInputFocus(e: PointerEvent) {
  if ((e.target as Element).closest('button') && isTextInput(document.activeElement)) e.preventDefault();
}

// Native touch listeners preserve horizontal trays and carousels without disabling
// vertical scrolling or pinch zoom across the entire app.
export function useTabSwipe(ref: React.RefObject<HTMLElement>, enabled: boolean, identity: string, navigate: (step: number) => void) {
  const navigateRef = useRef(navigate), suppressUntil = useRef(0); navigateRef.current = navigate;
  useEffect(() => {
    const root = ref.current; if (!root || !enabled) return;
    let gesture: { x: number; y: number; at: number; axis: GestureAxis; pointer?: number } | null = null;
    const cancel = () => { gesture = null; };
    const start = (x: number, y: number, target: EventTarget | null, pointer?: number) => {
      cancel(); suppressUntil.current = 0; const frame = root.getBoundingClientRect();
      if (x - frame.left < 24 || frame.right - x < 24 || isTextInput(document.activeElement) || !(target instanceof Element) || target.closest('input,textarea,select,a,[role="slider"],.bottom-nav,.story-tray,.notes-row,.highlights,.category-tabs,[data-horizontal-gesture]')) return;
      gesture = { x, y, at: Date.now(), axis: 'pending', pointer };
    };
    const move = (x: number, y: number, event: Event) => {
      if (!gesture) return;
      gesture.axis = gestureAxis(x - gesture.x, y - gesture.y, gesture.axis);
      if (gesture.axis !== 'horizontal') return;
      if (!event.cancelable) { cancel(); return; }
      event.preventDefault(); suppressUntil.current = Date.now() + 500;
    };
    const finish = (x: number, event: Event) => {
      const current = gesture; cancel(); if (!current || current.axis !== 'horizontal') return;
      event.preventDefault(); suppressUntil.current = Date.now() + 500;
      const step = tabSwipeStep(x - current.x, Date.now() - current.at, current.axis, root.clientWidth);
      if (step) { event.stopPropagation(); navigateRef.current(step); }
    };
    const touchStart = (event: TouchEvent) => { if (event.touches.length !== 1) { cancel(); return; } const point = event.touches[0]; start(point.clientX, point.clientY, event.target); };
    const touchMove = (event: TouchEvent) => { if (event.touches.length !== 1) { cancel(); return; } const point = event.touches[0]; move(point.clientX, point.clientY, event); };
    const touchEnd = (event: TouchEvent) => { if (event.changedTouches[0]) finish(event.changedTouches[0].clientX, event); else cancel(); };
    const pointerStart = (event: globalThis.PointerEvent) => { if (event.pointerType === 'touch') return; if (!event.isPrimary || event.button !== 0) { cancel(); return; } start(event.clientX, event.clientY, event.target, event.pointerId); };
    const pointerMove = (event: globalThis.PointerEvent) => { if (event.pointerType !== 'touch' && gesture?.pointer === event.pointerId) { move(event.clientX, event.clientY, event); } };
    const pointerEnd = (event: globalThis.PointerEvent) => { if (event.pointerType !== 'touch' && gesture?.pointer === event.pointerId) finish(event.clientX, event); };
    const click = (event: MouseEvent) => { if (Date.now() < suppressUntil.current) { event.preventDefault(); event.stopPropagation(); } };
    root.addEventListener('touchstart', touchStart, { passive: true, capture: true });
    root.addEventListener('touchmove', touchMove, { passive: false, capture: true });
    root.addEventListener('touchend', touchEnd, { passive: false, capture: true });
    root.addEventListener('touchcancel', cancel, true);
    root.addEventListener('pointerdown', pointerStart, true);
    window.addEventListener('pointermove', pointerMove, true); window.addEventListener('pointerup', pointerEnd, true); window.addEventListener('pointercancel', cancel, true);
    root.addEventListener('click', click, true); window.addEventListener('blur', cancel); document.addEventListener('visibilitychange', cancel);
    return () => {
      root.removeEventListener('touchstart', touchStart, true); root.removeEventListener('touchmove', touchMove, true); root.removeEventListener('touchend', touchEnd, true); root.removeEventListener('touchcancel', cancel, true);
      root.removeEventListener('pointerdown', pointerStart, true); window.removeEventListener('pointermove', pointerMove, true); window.removeEventListener('pointerup', pointerEnd, true); window.removeEventListener('pointercancel', cancel, true);
      root.removeEventListener('click', click, true); window.removeEventListener('blur', cancel); document.removeEventListener('visibilitychange', cancel);
    };
  }, [ref, enabled, identity]);
}

export function useMobileViewport() {
  useEffect(() => {
    const root = document.documentElement, viewport = window.visualViewport;
    let restingHeight = window.innerHeight, width = window.innerWidth, wasOpen = false, frame = 0;
    const measure = () => {
      // Pinch zoom must magnify the existing layout, not resize it and masquerade as a keyboard.
      if (viewport && Math.abs(viewport.scale - 1) > .01) return;
      if (Math.abs(window.innerWidth - width) > 20) { restingHeight = window.innerHeight; width = window.innerWidth; }
      const focused = isTextInput(document.activeElement) && !document.activeElement.readOnly;
      const layout = viewportLayout({ layoutHeight: window.innerHeight, visualHeight: viewport?.height ?? window.innerHeight,
        offsetTop: viewport?.offsetTop ?? 0, restingHeight, focused, wasOpen });
      wasOpen = layout.keyboardOpen;
      if (!wasOpen && !focused) restingHeight = window.innerHeight;
      root.style.setProperty('--app-height', `${layout.height}px`);
      root.style.setProperty('--app-top', `${layout.top}px`);
      root.dataset.keyboardOpen = String(wasOpen);
      const active = document.activeElement;
      if (focused && active instanceof HTMLElement) {
        let parent = active.parentElement;
        while (parent && parent !== root) {
          if (/auto|scroll/.test(getComputedStyle(parent).overflowY) && parent.scrollHeight > parent.clientHeight) {
            const composer = active.closest<HTMLElement>('.sheet-bottom,.comment-composer,.message-composer');
            revealWithin(parent, composer && parent.contains(composer) ? composer : active); break;
          }
          parent = parent.parentElement;
        }
      }
    };
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); };
    measure();
    viewport?.addEventListener('resize', schedule); viewport?.addEventListener('scroll', schedule);
    window.addEventListener('resize', schedule); document.addEventListener('focusin', schedule); document.addEventListener('focusout', schedule);
    return () => {
      cancelAnimationFrame(frame);
      viewport?.removeEventListener('resize', schedule); viewport?.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule); document.removeEventListener('focusin', schedule); document.removeEventListener('focusout', schedule);
      root.style.removeProperty('--app-height'); root.style.removeProperty('--app-top'); delete root.dataset.keyboardOpen;
    };
  }, []);
}

export function MessageGesture({ children, onReply, onMenu, disabled, messageId }: { messageId: string; children: ReactNode; onReply: () => void; onMenu: () => void; disabled: boolean }) {
  const gesture = useRef<{ x: number; y: number; pointer: number; axis: GestureAxis } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(), suppressClick = useRef(0);
  const [offset, setOffset] = useState(0);
  const reset = () => { clearTimeout(timer.current); gesture.current = null; setOffset(0); };
  useEffect(() => { if (disabled) reset(); }, [disabled]);
  useEffect(() => { const cancel = () => reset(); window.addEventListener('blur', cancel); document.addEventListener('visibilitychange', cancel); return () => { clearTimeout(timer.current); window.removeEventListener('blur', cancel); document.removeEventListener('visibilitychange', cancel); }; }, []);
  return <div id={`message-${messageId}`} className={`message-wrap ${offset ? 'swiping' : ''}`} style={{ transform: offset ? `translateX(${offset}px)` : undefined }}
    onContextMenu={e => { e.preventDefault(); if (Date.now() < suppressClick.current) return; reset(); onMenu(); }}
    onPointerDown={e => {
      if (disabled || !e.isPrimary || e.button !== 0 || (e.target as Element).closest('.message-options,.message-reaction')) return;
      reset(); suppressClick.current = 0; gesture.current = { x: e.clientX, y: e.clientY, pointer: e.pointerId, axis: 'pending' };
      if (e.pointerType !== 'mouse') timer.current = setTimeout(() => { reset(); suppressClick.current = Date.now() + 800; onMenu(); }, 550);
    }}
    onPointerMove={e => {
      const g = gesture.current; if (!g || g.pointer !== e.pointerId) return;
      const dx = e.clientX - g.x, dy = e.clientY - g.y;
      g.axis = gestureAxis(dx, dy, g.axis);
      if (g.axis !== 'pending') clearTimeout(timer.current);
      if (g.axis === 'horizontal') { e.currentTarget.setPointerCapture(e.pointerId); setOffset(Math.max(0, Math.min(72, dx * .8))); }
    }}
    onPointerUp={e => {
      const g = gesture.current; if (!g || g.pointer !== e.pointerId) return;
      const reply = g.axis === 'horizontal' && e.clientX - g.x > 55;
      if (g.axis !== 'pending') suppressClick.current = Date.now() + 500;
      reset(); if (reply) onReply();
    }}
    onPointerCancel={reset} onLostPointerCapture={reset}
    onClickCapture={e => { if (Date.now() < suppressClick.current) { e.preventDefault(); e.stopPropagation(); suppressClick.current = 0; } }}>
    {offset > 0 && <span className={`swipe-reply-hint ${offset >= 44 ? 'ready' : ''}`} aria-hidden="true"><HugeiconsIcon icon={ArrowLeft02Icon} size={18}/></span>}{children}
  </div>;
}
