'use client';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { person, post, profilePostIds, reelPostIds, baseFollows } from '../_lib/world';
import { createReelWheel, gestureAxis, reelSwipeStep, reelWheelStep, type GestureAxis } from '../_lib/mobile';
import { useApp } from './context';
import { Avatar, Icon, IconButton } from './ui';
import { FollowButton, PostActions } from './posts';
import { advancePlayback } from '../_lib/playback';

export function useSound(seed = 0, suspended = false) {
  const ctx = useRef<AudioContext | null>(null); const [on, setOn] = useState(false);
  const toggle = () => { if (!ctx.current) ctx.current = new AudioContext(); void ctx.current.resume(); setOn(v => !v); };
  useEffect(() => { if (!on || suspended || !ctx.current) return; const audio = ctx.current; void audio.resume();
    const play = () => { if (document.hidden) return; [0, 3, 7, 5].forEach((note, i) => { const osc = audio.createOscillator(), gain = audio.createGain(); const t = audio.currentTime + i * .4; osc.type = 'sine'; osc.frequency.value = 220 * Math.pow(2, (note + seed % 5) / 12); gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(.035, t + .04); gain.gain.exponentialRampToValueAtTime(.0001, t + .65); osc.connect(gain); gain.connect(audio.destination); osc.start(t); osc.stop(t + .7); }); };
    play(); const timer = setInterval(play, 2100); return () => { clearInterval(timer); void audio.suspend(); };
  }, [on, seed, suspended]);
  useEffect(() => () => { void ctx.current?.close(); }, []);
  return { on, toggle, mute: () => setOn(false) };
}
export function Reels() {
  const { nav, state, go, back, open, dispatch, playback } = useApp();
  const [paused, setPaused] = useState(false), [held, setHeld] = useState(false), [hidden, setHidden] = useState(false), [heart, setHeart] = useState(false), [slide, setSlide] = useState(0), [drag, setDrag] = useState(0), [captionOpen, setCaptionOpen] = useState(false), [settling, setSettling] = useState(false);
  const detail = !!(nav.id || nav.source);
  const profileAuthor = nav.source?.startsWith('profile:') ? Number(nav.source.split(':')[1]) : nav.id?.startsWith('u-') ? Number(nav.id.split('-')[1]) : undefined;
  const profileIds = useMemo(() => profileAuthor === undefined ? undefined : [...state.posts.filter(p => p.author === profileAuthor && p.type === 'reel').map(p => p.id), ...profilePostIds(profileAuthor).filter(id => post(id)?.type === 'reel')].filter(id => !state.hidden[id]), [profileAuthor, state.posts, state.hidden]);
  const available = useMemo(() => reelPostIds().filter(id => !state.hidden[id]), [state.hidden]);
  const friends = useMemo(() => available.filter(id => { const p = post(id)!; return state.following[p.author] ?? baseFollows(0, p.author); }), [available, state.following]);
  const startId = nav.id ?? available[0], position = nav.index ?? 0;
  const playlist = profileIds ?? (nav.tab === 'friends' ? friends : available);
  const idAt = (delta: number) => {
    if (!playlist.length) return '';
    const n = Math.max(0, position + delta);
    if (n === 0 && nav.id && nav.tab !== 'friends' && !state.hidden[nav.id]) return nav.id;
    const first = Math.max(0, playlist.indexOf(startId));
    return playlist[(first + n) % playlist.length];
  };
  const currentId = idAt(0), p = post(currentId, state.posts);
  const elapsed = useRef(0), progress = useRef<HTMLDivElement>(null), range = useRef<HTMLInputElement>(null), gesture = useRef({ pointer: -1, x: 0, y: 0, at: 0, moved: false, control: false, axis: 'pending' as GestureAxis, lastTap: 0 });
  const suppressClickUntil = useRef(0);
  const holdTimer = useRef<ReturnType<typeof setTimeout>>(), tapTimer = useRef<ReturnType<typeof setTimeout>>(), heartTimer = useRef<ReturnType<typeof setTimeout>>(), wheel = useRef(createReelWheel());
  const stage = useRef<HTMLDivElement>(null), settleTimer = useRef<ReturnType<typeof setTimeout>>(), transitioning = useRef(false), settleTarget = useRef<number | null>(null);
  const resetSwipe = useCallback(() => {
    clearTimeout(settleTimer.current); clearTimeout(holdTimer.current); clearTimeout(tapTimer.current);
    const pointer = gesture.current.pointer; gesture.current.pointer = -1;
    if (stage.current?.hasPointerCapture(pointer)) stage.current.releasePointerCapture(pointer);
    transitioning.current = false; settleTarget.current = null;
    setSettling(false); setDrag(0); setHeld(false);
  }, []);
  const commitStep = useCallback((index: number) => { go({ ...nav, index }, true); setPaused(false); setCaptionOpen(false); }, [go, nav]);
  const finishTransition = useCallback(() => {
    if (!transitioning.current) return;
    const target = settleTarget.current;
    resetSwipe();
    if (target !== null) commitStep(target);
  }, [resetSwipe, commitStep]);
  const settleBack = useCallback(() => {
    if (transitioning.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { resetSwipe(); return; }
    transitioning.current = true; settleTarget.current = null;
    setSettling(true); setDrag(0); setHeld(false);
    settleTimer.current = setTimeout(finishTransition, 260);
  }, [resetSwipe, finishTransition]);
  const step = useCallback((direction: number) => {
    if (nav.modal) return;
    // A distinct wheel gesture may arrive before the 180ms animation finishes.
    // Finish it first, and calculate from its destination rather than stale nav.
    const from = settleTarget.current ?? position;
    if (transitioning.current) {
      flushSync(finishTransition);
      // Establish the newly committed panel's resting position before animating it.
      stage.current?.getBoundingClientRect();
    }
    if (from + direction < 0) { settleBack(); return; }
    clearTimeout(holdTimer.current); clearTimeout(tapTimer.current);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { resetSwipe(); commitStep(from + direction); return; }
    settleTarget.current = from + direction;
    transitioning.current = true; setHeld(true); setSettling(true);
    setDrag(-direction * ((stage.current?.clientHeight ?? 700) + 12));
    // Transition-end owns the commit. The fallback covers interrupted rendering.
    settleTimer.current = setTimeout(finishTransition, 260);
  }, [commitStep, position, nav.modal, resetSwipe, settleBack, finishTransition]);
  useLayoutEffect(() => { resetSwipe(); }, [currentId, nav.tab, !!nav.modal, hidden, resetSwipe]);
  useEffect(() => {
    const cancel = () => { resetSwipe(); clearTimeout(holdTimer.current); clearTimeout(tapTimer.current); };
    window.addEventListener('blur', cancel);
    const observer = new ResizeObserver(cancel); if (stage.current) observer.observe(stage.current);
    return () => { window.removeEventListener('blur', cancel); observer.disconnect(); };
  }, [resetSwipe]);
  useLayoutEffect(() => {
    if (!p) return;
    elapsed.current = playback.current[p.id] ?? 0;
    const fraction = Math.min(1, elapsed.current / p.duration);
    if (progress.current) progress.current.style.transform = `scaleX(${fraction})`;
    if (range.current) range.current.value = String(Math.round(fraction * 1000));
    setSlide(Math.min(p.slides.length - 1, Math.floor(fraction * p.slides.length)));
    setPaused(false); setHeart(false);
  }, [currentId]); // Stable content identity owns its playhead.
  useEffect(() => { const change = () => setHidden(document.hidden); document.addEventListener('visibilitychange', change); return () => document.removeEventListener('visibilitychange', change); }, []);
  useEffect(() => {
    if (!p || paused || held || nav.modal || hidden) return;
    let frame: number, last = performance.now();
    const tick = (now: number) => { elapsed.current = advancePlayback(elapsed.current, now - last, p.duration, true); last = now; playback.current[p.id] = elapsed.current; const fraction = elapsed.current / p.duration; if (progress.current) progress.current.style.transform = `scaleX(${fraction})`; if (range.current) range.current.value = String(Math.round(fraction * 1000)); setSlide(Math.min(p.slides.length - 1, Math.floor(fraction * p.slides.length))); frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame);
  }, [currentId, p?.duration, paused, held, !!nav.modal, hidden]);
  useEffect(() => {
    const el = stage.current; if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (nav.modal || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1);
      const result = reelWheelStep(wheel.current, delta, performance.now(), gesture.current.pointer !== -1);
      wheel.current = result.next;
      if (result.direction) step(result.direction);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [step, !!nav.modal]);
  useEffect(() => { const key = (e: KeyboardEvent) => { if (nav.modal || ['INPUT', 'TEXTAREA', 'BUTTON'].includes((e.target as HTMLElement).tagName)) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); step(e.key === 'ArrowDown' ? 1 : -1); } if (e.code === 'Space') { e.preventDefault(); setPaused(v => !v); } }; window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key); }, [step, !!nav.modal]);
  useEffect(() => () => { clearTimeout(holdTimer.current); clearTimeout(tapTimer.current); clearTimeout(heartTimer.current); clearTimeout(settleTimer.current); }, []);
  if (!p) return <div className="empty-state"><p>{nav.tab === 'friends' ? 'Follow a few people to see their reels here.' : 'This reel is no longer here.'}</p><button className="button" onClick={() => go({ page: 'reels' }, true)}>Back to reels</button></div>;
  const like = () => { dispatch({ type: 'like', id: p.id, value: true }); setHeart(true); clearTimeout(heartTimer.current); heartTimer.current = setTimeout(() => setHeart(false), 850); };
  const renderPanel = (item: NonNullable<typeof p>, offset: string, active = false) => <div
    className={`reel-panel ${active ? 'current' : 'preview'}`} aria-hidden={active ? undefined : true} ref={node => { if (node) node.inert = !active || settling || drag !== 0; }}
    onTransitionEnd={active ? e => { if (e.target === e.currentTarget && e.propertyName === 'transform') finishTransition(); } : undefined}
    style={{ transform: `translateY(${offset})` }}>
    <div className={`reel-content ${(item.slides[active ? slide : 0] ?? item.slides[0]).length > 115 ? 'very-long-copy' : (item.slides[active ? slide : 0] ?? item.slides[0]).length > 85 ? 'long-copy' : ''}`}><p>{item.slides[active ? slide : 0] ?? item.slides[0]}</p></div>
    <div className="reel-bottom"><div className="reel-author"><Avatar id={item.author} size={35} onClick={() => go({ page: 'profile', id: String(item.author) })}/><div className="reel-identity"><button className="username" onClick={() => go({ page: 'profile', id: String(item.author) })}>{person(item.author).username}</button><button className="audio-link" onClick={() => go({ page: 'audio', id: item.audio, source: `audio:${item.audioAuthor ?? item.author}` })}><Icon name="music" size={12}/><span>{item.audio}</span></button></div>{item.author !== 0 && <FollowButton id={item.author} compact/>}</div><button className={`reel-caption ${(active && captionOpen) ? 'expanded' : ''}`} onClick={() => setCaptionOpen(v => !v)}>{item.caption}{!(active && captionOpen) && item.caption.length > 65 && <span>… more</span>}</button></div>
    {state.reposted[item.id] !== undefined && <button className="repost-note" onClick={() => open({ type: 'repost', id: item.id })}><span>{state.reposted[item.id] || 'Add a thought…'}</span><Avatar id={0} size={30}/></button>}<PostActions p={item} rail/><button className="reel-more" aria-label="Reel options" onClick={() => open({ type: 'postMenu', id: item.id })}><Icon name="options"/></button>

  </div>;
  const next = post(idAt(1), state.posts), previous = position > 0 ? post(idAt(-1), state.posts) : undefined;
  return <div className={`reels-view ${paused ? 'paused' : ''} ${drag || settling ? 'swiping' : ''} ${settling ? 'settling' : ''}`} ref={stage} tabIndex={0} aria-label="Reels. Swipe up or use arrow keys for the next reel."
    onClickCapture={e => {
      if (Date.now() < suppressClickUntil.current) { e.preventDefault(); e.stopPropagation(); }
    }} onPointerDown={e => {
      if (!e.isPrimary || e.button !== 0 || gesture.current.pointer !== -1 || nav.modal) return;
      // A new finger-down is a new swipe, even before the previous animation ends.
      // Commit first so its identity-reset effect cannot cancel this new gesture.
      if (transitioning.current) flushSync(finishTransition);
      clearTimeout(tapTimer.current);
      suppressClickUntil.current = 0;
      const control = !!(e.target as HTMLElement).closest('button,a,input');
      gesture.current = { ...gesture.current, pointer: e.pointerId, x: e.clientX, y: e.clientY, at: Date.now(), moved: false, control, axis: 'pending' };
      // Keep ordinary button taps intact; take capture once the finger drags.
      if (!control) e.currentTarget.setPointerCapture(e.pointerId);
      if (!control) holdTimer.current = setTimeout(() => setHeld(true), 300);
    }} onPointerMove={e => {
      const current = gesture.current;
      if (current.pointer !== e.pointerId || transitioning.current) return;
      const dy = e.clientY - current.y;
      current.axis = gestureAxis(e.clientX - current.x, dy, current.axis);
      if (current.axis === 'pending') return;
      current.moved = true; current.lastTap = 0; clearTimeout(holdTimer.current);
      suppressClickUntil.current = Date.now() + 500;
      setHeld(current.axis === 'vertical');
      if (current.axis === 'vertical') {
        e.preventDefault();
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId);
        const height = stage.current?.clientHeight ?? 700;
        setDrag(Math.max(-height, Math.min(height, position === 0 && dy > 0 ? dy * .2 : dy)));
      }
    }} onPointerUp={e => {
      const current = gesture.current;
      if (current.pointer !== e.pointerId) return;
      current.pointer = -1; clearTimeout(holdTimer.current);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
      const dy = e.clientY - current.y, dt = Date.now() - current.at;
      setHeld(false);
      const axis = gestureAxis(e.clientX - current.x, dy, current.axis);
      const direction = reelSwipeStep(dy, dt, axis, stage.current?.clientHeight ?? 700);
      if (current.moved || direction) suppressClickUntil.current = Date.now() + 500;
      if (direction) { step(direction); return; }
      if (current.moved) { settleBack(); return; }
      if (current.control) return;
      setDrag(0); if (dt > 300) return;
      if (Date.now() - current.lastTap < 280) { clearTimeout(tapTimer.current); like(); current.lastTap = 0; }
      else { current.lastTap = Date.now(); tapTimer.current = setTimeout(() => setPaused(v => !v), 280); }
    }} onPointerCancel={e => {
      if (gesture.current.pointer !== e.pointerId) return;
      gesture.current.pointer = -1; gesture.current.lastTap = 0;
      clearTimeout(holdTimer.current); clearTimeout(tapTimer.current); settleBack();
    }} onLostPointerCapture={e => {
      if (e.target !== e.currentTarget || gesture.current.pointer !== e.pointerId) return;
      gesture.current.pointer = -1; gesture.current.lastTap = 0;
      clearTimeout(holdTimer.current); clearTimeout(tapTimer.current); settleBack();
    }}>
    <header className="reels-header">{detail ? <IconButton icon="back" label="Back" onClick={back}/> : <IconButton icon="plus" label="Create reel" onClick={() => open({ type: 'create', extra: 'reel' })}/>}<div className="reels-tabs">{detail ? <strong>Reels</strong> : <><button className={nav.tab !== 'friends' ? 'selected' : ''} onClick={() => go({ page: 'reels' }, true)}>Reels</button><button className={nav.tab === 'friends' ? 'selected' : ''} onClick={() => go({ page: 'reels', tab: 'friends', index: 0 }, true)} aria-label="Friends">Friends<span className="tiny-friends" aria-hidden="true"><Avatar id={2} size={22} singleInitial/><Avatar id={3} size={22} singleInitial/><Avatar id={1} size={22} singleInitial/></span></button></>}</div></header>
    <div className="reel-touch">
      {renderPanel(p, `${drag}px`, true)}
      {next && renderPanel(next, `calc(100% + 12px + ${drag}px)`)}
      {previous && renderPanel(previous, `calc(-100% - 12px + ${drag}px)`)}
      {paused && <button className="pause-indicator" aria-label="Play reel" onClick={() => setPaused(false)}><Icon name="play" size={48} filled/></button>}{heart && <span className="big-heart"><Icon name="heart" size={96} filled/></span>}
    </div>
    <div className="reel-timeline"><div className="reel-progress" ref={progress}/><input ref={range} type="range" min="0" max="1000" defaultValue="0" aria-label="Reel progress" onPointerDown={() => setHeld(true)} onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)} onChange={e => { elapsed.current = Number(e.target.value) / 1000 * p.duration; playback.current[p.id] = elapsed.current; setSlide(Math.min(p.slides.length - 1, Math.floor(Number(e.target.value) / 1000 * p.slides.length))); if (progress.current) progress.current.style.transform = `scaleX(${Number(e.target.value) / 1000})`; }}/></div>
  </div>;
}
