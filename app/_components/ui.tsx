'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ENTE_ID } from '../_lib/ente';
import { person } from '../_lib/world';
import { useApp } from './context';
import { isTextInput } from './mobile';
import { gestureAxis, moveSheetTouch, sheetRelease, type GestureAxis, type SheetTouch } from '../_lib/mobile';

import { HugeiconsIcon } from '@hugeicons/react';
import {
  PinIcon, ThreadsIcon, NotificationOff02Icon, FilterHorizontalIcon, UserAdd01Icon, Globe02Icon, Menu02Icon, Home09Icon, FavouriteIcon, BubbleChatIcon, SentIcon, RepeatIcon, Bookmark02Icon,
  Search01Icon, PlaySquareIcon, AddCircleIcon, Add01Icon, AddSquareIcon, ArrowLeft01Icon,
  ArrowDown01Icon, Cancel01Icon, MoreHorizontalIcon, Grid3X3Icon, UserSquareIcon,
  Menu01Icon, Tick01Icon, MusicNote03Icon, PlayIcon, PauseIcon, VolumeOffIcon,
  VolumeHighIcon, SmileIcon, Edit02Icon, Link01Icon, Camera01Icon, Location01Icon,
  Clock01Icon, Delete02Icon, Copy01Icon, ViewIcon, UserIcon, Call02Icon, Video01Icon, Mic01Icon, Image01Icon, StickerIcon, ArrowLeft02Icon, ArrowRight02Icon, TextIcon, StarIcon,
} from '@hugeicons/core-free-icons';

const icons = {
  threads: ThreadsIcon, notificationsOff: NotificationOff02Icon, filter: FilterHorizontalIcon, userAdd: UserAdd01Icon, globe: Globe02Icon, options: Menu02Icon.slice(0, 2),
  home: Home09Icon, heart: FavouriteIcon, comment: BubbleChatIcon.slice(0, 1), send: SentIcon,
  repost: RepeatIcon, bookmark: Bookmark02Icon, search: Search01Icon, reels: PlaySquareIcon,
  plus: Add01Icon, circlePlus: AddCircleIcon, squarePlus: AddSquareIcon, back: ArrowLeft02Icon, right: ArrowRight02Icon, down: ArrowDown01Icon,
  close: Cancel01Icon, more: MoreHorizontalIcon, grid: Grid3X3Icon, tagged: UserSquareIcon,
  menu: Menu01Icon, check: Tick01Icon, music: MusicNote03Icon, play: PlayIcon, pause: PauseIcon,
  muted: VolumeOffIcon, volume: VolumeHighIcon, smile: SmileIcon, compose: Edit02Icon,
  pushpin: PinIcon, link: Link01Icon, camera: Camera01Icon, pin: Location01Icon, clock: Clock01Icon,
  phone: Call02Icon, video: Video01Icon, mic: Mic01Icon, image: Image01Icon, sticker: StickerIcon, text: TextIcon, star: StarIcon,
  trash: Delete02Icon, copy: Copy01Icon, eye: ViewIcon, user: UserIcon,
};
const filledPlaySquare: typeof PlaySquareIcon = [
  ['path', { ...PlaySquareIcon[0][1], fill: 'currentColor' }],
  PlaySquareIcon[1],
];
export function Icon({ name, size = 24, filled = false, className = '' }: { name: string; size?: number; filled?: boolean; className?: string }) {
  const glyph = filled && name === 'reels' ? filledPlaySquare : icons[name as keyof typeof icons] ?? MoreHorizontalIcon;
  return <HugeiconsIcon icon={glyph} size={size} strokeWidth={1.8} fill={filled && name !== 'reels' ? 'currentColor' : 'none'} className={className} aria-hidden="true"/>;
}
export function IconButton({ icon, label, onClick, className = '', filled, children }: { icon: string; label: string; onClick: () => void; className?: string; filled?: boolean; children?: ReactNode }) { return <button type="button" className={`icon-button ${className}`} aria-label={label} onClick={onClick}><Icon name={icon} filled={filled}/>{children}</button>; }
export function Wordmark({ decorative = false }: { decorative?: boolean }) {
  return <img className="brand-wordmark" src="/brand/befake-wordmark.png?v=5" width={99} height={33} alt={decorative ? '' : 'BeFake'} fetchPriority="high" decoding="sync" draggable={false}/>;
}
export function Avatar({ id, size = 36, ring = false, seen = false, closeFriends = false, online = false, singleInitial = true, onClick, plus = false, onAdd }: { id: number; size?: number; ring?: boolean; seen?: boolean; closeFriends?: boolean; online?: boolean; singleInitial?: boolean; onClick?: () => void; plus?: boolean; onAdd?: () => void }) {
  const p = person(id); const style = { width: size, height: size, '--avatar-color': p.color, '--avatar-font-size': `${Math.max(10, Math.round(size * .28))}px` } as React.CSSProperties;
  const inner = <><span className="avatar-inner">{id === ENTE_ID ? <img className="avatar-ente-logo" src="/brand/ente-avatar.jpg" alt="Ente" width={400} height={400} draggable={false}/> : <span className="avatar-initials">{singleInitial ? p.initials[0] : p.initials}</span>}</span>{online && <span className="avatar-online" role="img" aria-label="Active now"/>}{plus && !onAdd && <span className="avatar-plus"><Icon name="plus" size={13}/></span>}</>;
  const cls = `avatar ${ring ? 'ring' : ''} ${seen ? 'seen' : ''} ${closeFriends ? 'close-friends' : ''}`;
  const face = onClick ? <button className={cls} style={style} onClick={onClick} aria-label={`Open ${p.username}${ring ? ' story' : ' profile'}`}>{inner}</button> : <span className={cls} style={style}>{inner}</span>;
  return plus && onAdd ? <span className="avatar-wrap" style={{ width:size, height:size }}>{face}<button className="avatar-plus" aria-label="Add to your story" onClick={onAdd}><Icon name="plus" size={13}/></button></span> : face;
}
export function Header({ title, children, back = true }: { title: string; children?: ReactNode; back?: boolean }) { const app = useApp(); return <header className="page-header">{back ? <IconButton icon="back" label="Back" onClick={app.back}/> : <span className="header-spacer"/>}<h1>{title}</h1><div className="header-right">{children}</div></header>; }
export function Empty({ icon = 'bookmark', title, text, action }: { icon?: string; title: string; text?: string; action?: ReactNode }) { return <div className="empty-state"><span className="empty-icon"><Icon name={icon} size={34}/></span><h2>{title}</h2>{text && <p>{text}</p>}{action}</div>; }
export function useDialogFocus(ref: React.RefObject<HTMLElement>, identity: string) {
  useEffect(() => {
    const root = ref.current, previous = document.activeElement as HTMLElement;
    root?.focus({ preventScroll: true });
    const trap = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const els = Array.from(root?.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href], [tabindex="0"]') ?? []).filter(el => el.getClientRects().length > 0);
      if (!els.length) { e.preventDefault(); return; }
      const first = els[0], last = els[els.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === root)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    root?.addEventListener('keydown', trap);
    // Returning to a composer must not reopen the software keyboard after dismissing a sheet.
    return () => { root?.removeEventListener('keydown', trap); if (previous?.isConnected && !isTextInput(previous)) previous.focus?.({ preventScroll: true }); };
  }, [identity]);
}
export function Sheet({ title, children, tall = false, full = false, hideTitle = false, className = '', identity = title, onClose }: { title: string; identity?: string; children: ReactNode; tall?: boolean; full?: boolean; hideTitle?: boolean; className?: string; onClose?: () => void }) {
  const { back } = useApp();
  const ref = useRef<HTMLDivElement>(null), gesture = useRef<{ x: number; y: number; at: number; axis: GestureAxis } | null>(null), closing = useRef<ReturnType<typeof setTimeout>>();
  const [offset, setOffset] = useState(0), [dragging, setDragging] = useState(false), [expanded, setExpanded] = useState(false), [leaving, setLeaving] = useState(false), [settled, setSettled] = useState(false);
  const reset = () => { gesture.current = null; setOffset(0); setDragging(false); };
  const close = () => {
    if (closing.current) return;
    if (isTextInput(document.activeElement)) document.activeElement.blur();
    if (full) { (onClose ?? back)(); return; }
    setLeaving(true); closing.current = setTimeout(onClose ?? back, 180);
  };
  const finish = (y: number) => {
    const g = gesture.current; if (!g) return;
    const result = sheetRelease(y - g.y, Date.now() - g.at, expanded, tall);
    reset();
    if (result === 'close') close();
    else if (result === 'expand') setExpanded(true);
    else if (result === 'collapse') setExpanded(false);
  };
  const handlers = useRef({ close, finish }); handlers.current = { close, finish };
  useEffect(() => { clearTimeout(closing.current); closing.current = undefined; reset(); setExpanded(false); setLeaving(false); }, [identity]);
  useEffect(() => () => clearTimeout(closing.current), []);
  useEffect(() => { setSettled(false); const timer = setTimeout(() => setSettled(true), 240); return () => clearTimeout(timer); }, [identity]);
  useDialogFocus(ref, identity);
  useEffect(() => {
    const root = ref.current; if (!root || full) return;
    // Native touch listeners let a downward pull dismiss at the top of a list,
    // while upward gestures and gestures begun partway down remain ordinary scrolling.
    let touch: SheetTouch | null = null;
    const start = (e: TouchEvent) => {
      touch = null;
      if (e.touches.length !== 1) { reset(); return; }
      if (root.scrollTop > 0 || !(e.target instanceof Element) || e.target.closest('button,input,textarea,a,select,.sheet-grab,.sheet-title')) return;
      let parent: Element | null = e.target;
      while (parent && parent !== root) {
        if (/auto|scroll/.test(getComputedStyle(parent).overflowY) && parent.scrollTop > 0) return;
        parent = parent.parentElement;
      }
      touch = { x: e.touches[0].clientX, y: e.touches[0].clientY, axis: 'pending' };
    };
    const move = (e: TouchEvent) => {
      // Handle/title swipes belong to the pointer handlers. Their touch events
      // also bubble here, but must not reset that gesture on every move.
      const point = e.touches[0];
      const result = moveSheetTouch(touch, { x: point?.clientX ?? 0, y: point?.clientY ?? 0, count: e.touches.length, cancelable: e.cancelable });
      if (result.kind === 'ignore' || !touch) return;
      if (result.kind === 'cancel') { reset(); touch = null; return; }
      touch.axis = result.axis;
      if (result.kind !== 'drag') return;
      e.preventDefault();
      if (!gesture.current) {
        gesture.current = { ...touch, at: Date.now() };
        if (isTextInput(document.activeElement)) document.activeElement.blur();
        setSettled(true); setDragging(true);
      }
      setOffset(result.delta);
    };
    const end = (e: TouchEvent) => { if (touch && gesture.current) handlers.current.finish(e.changedTouches[0]?.clientY ?? touch.y); touch = null; };
    const cancel = () => { touch = null; reset(); };
    root.addEventListener('touchstart', start, { passive: true }); root.addEventListener('touchmove', move, { passive: false });
    root.addEventListener('touchend', end); root.addEventListener('touchcancel', cancel); window.addEventListener('blur', cancel); document.addEventListener('visibilitychange', cancel);
    return () => { root.removeEventListener('touchstart', start); root.removeEventListener('touchmove', move); root.removeEventListener('touchend', end); root.removeEventListener('touchcancel', cancel); window.removeEventListener('blur', cancel); document.removeEventListener('visibilitychange', cancel); };
  }, [full, title]);
  const drag = {
    onPointerDown: (e: React.PointerEvent) => {
      if (!e.isPrimary || e.button !== 0 || (e.target as Element).closest('button')) return;
      gesture.current = { x: e.clientX, y: e.clientY, at: Date.now(), axis: 'pending' };
      e.currentTarget.setPointerCapture(e.pointerId); setSettled(true); setDragging(true);
    },
    onPointerMove: (e: React.PointerEvent) => {
      const g = gesture.current; if (!g) return;
      g.axis = gestureAxis(e.clientX - g.x, e.clientY - g.y, g.axis);
      if (g.axis === 'vertical') {
        if (isTextInput(document.activeElement)) document.activeElement.blur();
        setOffset(Math.max(0, e.clientY - g.y));
      }
    },
    onPointerCancel: reset, onLostPointerCapture: reset,
    onPointerUp: (e: React.PointerEvent) => { if (gesture.current?.axis === 'vertical') finish(e.clientY); else reset(); },
  };
  return <div className={`modal-layer ${leaving ? 'leaving' : ''}`}><button className="sheet-backdrop" tabIndex={-1} aria-label={`Close ${title}`} onClick={close}/><section className={`sheet ${tall ? 'tall' : ''} ${full ? 'full-screen-sheet' : ''} ${hideTitle ? 'no-sheet-title' : ''} ${expanded ? 'expanded-sheet' : ''} ${dragging ? 'dragging' : ''} ${leaving ? 'leaving' : ''} ${settled ? 'settled' : ''} ${className}`} style={offset > 0 ? { transform: `translateY(${offset}px)` } : undefined} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref} onKeyDown={onClose ? e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } } : undefined}>
    {!full && <div className="sheet-grab" {...drag}><span className="sheet-handle"/></div>}
    <div className="sheet-title" {...(!full ? drag : {})}>{full ? <IconButton icon="back" label={`Close ${title}`} onClick={close}/> : <span/>}<h2>{title}</h2>{full ? <span/> : <IconButton icon="close" label={`Close ${title}`} onClick={close}/>}</div>{children}</section></div>;
}
