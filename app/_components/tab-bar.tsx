'use client';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { Avatar, Icon } from './ui';

const tabs = [
  { page: 'home', icon: 'home', label: 'Home', name: 'Home' },
  { page: 'reels', icon: 'reels', label: 'Reels', name: 'Reels' },
  { page: 'inbox', icon: 'send', label: 'Messages', name: 'Messages' },
  { page: 'explore', icon: 'search', label: 'Search', name: 'Search' },
  { page: 'profile', icon: 'user', label: 'Profile', name: 'Your profile' },
];
export const mainTabs = tabs.map(tab => tab.page);
const NAV_ICON_SIZE = 23;

export function TabBar({ selected, inactive, onSelect }: {
  selected: number; inactive: boolean; onSelect: (page: string) => void;
}) {
  const lens = useRef<HTMLSpanElement>(null);
  const gesture = useRef<{ pointer: number; x: number; dragged: boolean } | null>(null);
  const previous = useRef(selected);
  const [tracking, setTracking] = useState<{ position: number; index: number; dragged: boolean } | null>(null);
  const cancel = () => { gesture.current = null; setTracking(null); };

  useLayoutEffect(() => {
    const old = previous.current;
    previous.current = selected;
    if (!lens.current || old < 0 || selected < 0 || old === selected) return;
    const el = lens.current, from = getComputedStyle(el).transform;
    el.getAnimations().forEach(animation => animation.cancel());
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // The position transition can be retargeted mid-flight; the lens flexes separately.
    const stretch = 1.08 + Math.min(Math.abs(selected - old), 3) * .025;
    el.animate([
      { transform: from === 'none' ? 'scale(1)' : from },
      { transform: `scale(${stretch}, .96)`, offset: .3 },
      { transform: 'scale(.99, 1.01)', offset: .72 },
      { transform: 'scale(1)' },
    ], { duration: 400, easing: 'cubic-bezier(.2,.75,.25,1)' });
  }, [selected]);

  useEffect(() => { cancel(); }, [selected, inactive]);
  useEffect(() => {
    const reset = () => cancel();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stopMotion = () => { if (reduceMotion.matches) lens.current?.getAnimations().forEach(animation => animation.cancel()); };
    window.addEventListener('blur', reset);
    window.addEventListener('resize', reset);
    document.addEventListener('visibilitychange', reset);
    reduceMotion.addEventListener('change', stopMotion);
    return () => {
      window.removeEventListener('blur', reset);
      window.removeEventListener('resize', reset);
      document.removeEventListener('visibilitychange', reset);
      reduceMotion.removeEventListener('change', stopMotion);
      lens.current?.getAnimations().forEach(animation => animation.cancel());
    };
  }, []);

  const positionAt = (event: PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (event.clientY < rect.top - 20 || event.clientY > rect.bottom + 20 || event.clientX < rect.left - 12 || event.clientX > rect.right + 12) return null;
    const inset = parseFloat(getComputedStyle(event.currentTarget).paddingLeft);
    const width = (rect.width - inset * 2) / tabs.length;
    const position = Math.max(0, Math.min(tabs.length - 1, (event.clientX - rect.left - inset) / width - .5));
    return { position, index: Math.round(position) };
  };
  const display = tracking?.index ?? selected;
  return <nav className="bottom-nav" aria-label="Main navigation"
    data-tracking={!!tracking} data-dragging={tracking?.dragged ?? false}
    style={{ '--selected-tab': Math.max(0, tracking?.position ?? selected), '--nav-icon-size': `${NAV_ICON_SIZE}px` } as CSSProperties}
    onPointerDown={event => {
      if (inactive || !event.isPrimary || event.button !== 0) return;
      const target = (event.target as Element).closest<HTMLElement>('[data-tab-index]');
      if (!target) return;
      const index = Number(target.dataset.tabIndex);
      lens.current?.getAnimations().forEach(animation => animation.cancel());
      gesture.current = { pointer: event.pointerId, x: event.clientX, dragged: false };
      setTracking({ position: index, index, dragged: false });
      event.currentTarget.setPointerCapture(event.pointerId);
    }}
    onPointerMove={event => {
      const g = gesture.current;
      if (!g || g.pointer !== event.pointerId) return;
      if (Math.abs(event.clientX - g.x) > 6) g.dragged = true;
      const next = positionAt(event);
      if (!next) setTracking(null);
      else if (g.dragged) setTracking({ ...next, dragged: true });
    }}
    onPointerUp={event => {
      if (gesture.current?.pointer !== event.pointerId) return;
      const next = positionAt(event);
      cancel();
      if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
      if (next && !inactive) onSelect(tabs[next.index].page);
    }}
    onPointerCancel={cancel} onLostPointerCapture={cancel}>
    <span className="nav-selection" data-visible={display >= 0} aria-hidden="true"><span className="nav-lens" ref={lens}/></span>
    {tabs.map(({ page, icon, label, name }, index) => <button type="button" key={page} data-tab-index={index}
      className={display === index ? 'active' : ''} aria-label={name} aria-current={selected === index ? 'page' : undefined}
      onClick={event => { if (event.detail === 0) onSelect(page); }}>
      <span className="nav-icon">
        {page === 'profile' ? <span className="nav-avatar"><Avatar id={0} size={NAV_ICON_SIZE}/></span> : <Icon name={icon} size={NAV_ICON_SIZE} filled={display === index}/>}
      </span>
      <span className="sr-only">{label}</span>
    </button>)}
  </nav>;
}
