'use client';
import { createContext, useCallback, useContext, useEffect, useReducer, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { initialState, reducer, type Action, type WorldState } from '../_lib/state';
import { post } from '../_lib/world';

export type Modal = { type: 'profileSetup' | 'banners' | 'dashboard' | 'discoverPeople' | 'threads' | 'friendMap' | 'inboxOptions' | 'inboxFilter' | 'about' | 'account' | 'attachPost' | 'attachment' | 'call' | 'collections' | 'comments' | 'conversationDetails' | 'create' | 'editMessage' | 'editProfile' | 'feedMenu' | 'groupMembers' | 'likes' | 'messageMedia' | 'messageMenu' | 'messageReactions' | 'messageTools' | 'newCollection' | 'newHighlight' | 'newMessage' | 'note' | 'noteReply' | 'people' | 'personMenu' | 'postMenu' | 'profileMenu' | 'profileShare' | 'repost' | 'requests' | 'share' | 'shareStory' | 'sharedPosts' | 'story' | 'storyMenu' | 'taggedPeople' | 'viewers'; id?: string; extra?: string; slide?: number };
export type Screen = { page: string; id?: string; tab?: string; index?: number; source?: string; modal?: Modal; storyScreen?: { modal: Modal; key: number }; key?: number; modalDepth?: number };
type AppContextValue = { state: WorldState; dispatch: Dispatch<Action>; nav: Screen; go: (screen: Screen, replace?: boolean) => void; finishComposer: () => void; back: () => void; open: (m: Modal) => void; toast: (text: string) => void; scrolls: React.MutableRefObject<Record<number, number>>; playback: React.MutableRefObject<Record<string, number>>; ready: boolean; views: React.MutableRefObject<Record<string, unknown>> };
const AppContext = createContext<AppContextValue | null>(null);
const pages = new Set(['home', 'reels', 'explore', 'inbox', 'thread', 'profile', 'post', 'activity', 'saved', 'collection', 'audio', 'location', 'tag']);
function readHash(freshVisit = false): Screen {
  const [p, query] = window.location.hash.slice(1).split('?'); const q = new URLSearchParams(query);
  // Personal media belongs to the previous document; its old URL cannot reopen it.
  if ((p === 'post' || p === 'reels') && q.has('id') && !post(q.get('id')!)) return { page: 'home' };
  return { page: pages.has(p) ? p : 'home', id: freshVisit && p === 'explore' ? undefined : q.get('id') ?? undefined, source: freshVisit ? undefined : q.get('source') ?? undefined, index: !freshVisit && q.has('index') ? Math.max(0, Math.min(1e8, Number(q.get('index')) || 0)) : undefined, tab: freshVisit ? undefined : q.get('tab') ?? undefined };
}
function urlFor(s: Screen) { const q = new URLSearchParams(); for (const k of ['id', 'index', 'source', 'tab'] as const) if (s[k] !== undefined) q.set(k, String(s[k])); return `#${s.page}${q.size ? `?${q}` : ''}`; }
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const [nav, setNav] = useState<Screen>({ page: 'home', key: 0 });
  const currentScreen = useRef(nav); currentScreen.current = nav;
  const [ready, setReady] = useState(false), [message, setMessage] = useState('');
  const visit = useRef('');
  const views = useRef<Record<string, unknown>>({}), dismissPatch = useRef<Screen | null>(null);
  const resetDismissScroll = useRef(false);
  const scrolls = useRef<Record<number, number>>({}), playback = useRef<Record<string, number>>({});
  const nextKey = useRef(0), toastTimer = useRef<ReturnType<typeof setTimeout>>(), depth = useRef(0);
  const toast = useCallback((text: string) => { setMessage(text); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setMessage(''), 2600); }, []);
  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    // Retire the old saved demo. This version never reads or writes visit data.
    try { localStorage.removeItem('befake-world-v3'); } catch { /* Storage may be disabled. */ }
    if (!visit.current) visit.current = uid('visit');
    // Preserve Next's history metadata; losing it makes Back reload the app,
    // discarding the in-memory feed position when a sheet is dismissed.
    const first = { ...readHash(true), key: 0 }; setNav(first); window.history.replaceState({ ...window.history.state, befake: true, visit: visit.current, screen: first, depth: 0 }, '', urlFor(first)); setReady(true);
    const pop = (e: PopStateEvent) => { scrolls.current[currentScreen.current.key ?? 0] = document.querySelector('.screen-scroll')?.scrollTop ?? 0; if (e.state?.befake && e.state.visit === visit.current) { const restored = dismissPatch.current ? { ...e.state.screen, ...dismissPatch.current, key: e.state.screen.key } : e.state.screen; dismissPatch.current = null; if (resetDismissScroll.current) { scrolls.current[restored.key ?? 0] = 0; resetDismissScroll.current = false; } depth.current = e.state.depth; nextKey.current = Math.max(nextKey.current, restored.key ?? 0); window.history.replaceState({ ...e.state, screen: restored }, '', urlFor(restored)); setNav(restored); } else { dismissPatch.current = null; const fresh = { ...readHash(), index: undefined, key: ++nextKey.current }; window.history.replaceState({ ...e.state, befake: true, visit: visit.current, screen: fresh, depth: 0 }, '', urlFor(fresh)); setNav(fresh); depth.current = 0; } };
    const onHash = () => { if (!window.history.state?.befake || window.history.state.visit !== visit.current) setNav({ ...readHash(), key: ++nextKey.current }); };
    // Back/Forward can resurrect an entire document without mounting React again.
    const onPageShow = (event: PageTransitionEvent) => { if (event.persisted) window.location.reload(); };
    window.addEventListener('popstate', pop); window.addEventListener('hashchange', onHash);
    window.addEventListener('pageshow', onPageShow);
    return () => { window.history.scrollRestoration = previousRestoration; window.removeEventListener('popstate', pop); window.removeEventListener('hashchange', onHash); window.removeEventListener('pageshow', onPageShow); clearTimeout(toastTimer.current); };
  }, [toast]);
  useEffect(() => { if (!ready || !state.pending.length && !state.publications.length) return; const tick = () => { if (!document.hidden) dispatch({ type: 'tick', now: Date.now() }); }; tick(); const timer = setInterval(tick, state.publications.length ? 100 : 1000); document.addEventListener('visibilitychange', tick); return () => { clearInterval(timer); document.removeEventListener('visibilitychange', tick); }; }, [ready, state.pending.length, state.publications.length]);
  const go = useCallback((screen: Screen, replace = false) => {
    const scroll = document.querySelector('.screen-scroll')?.scrollTop ?? 0;
    scrolls.current[nav.key ?? 0] = scroll;
    const samePage = screen.page === nav.page && screen.id === nav.id;
    if (replace && nav.modal && !screen.modal && samePage && depth.current > 0) {
      dismissPatch.current = { ...screen, modal: undefined, modalDepth: undefined, storyScreen: undefined };
      window.history.go(-Math.min(depth.current, nav.modalDepth ?? 1));
      return;
    }
    if (replace && samePage && screen.modal?.type === 'story' && nav.storyScreen) {
      dismissPatch.current = { ...screen, modalDepth: 1, storyScreen: undefined };
      window.history.go(-Math.max(1, (nav.modalDepth ?? 2) - 1));
      return;
    }
    let key = replace ? nav.key : ++nextKey.current;
    let modalDepth = screen.modal ? samePage && nav.modal ? (nav.modalDepth ?? 1) + (replace ? 0 : 1) : 1 : undefined;
    if (screen.modal && !samePage) {
      const underneath = { ...screen, modal: undefined, modalDepth: undefined, storyScreen: undefined, key };
      if (!replace) depth.current++;
      window.history[replace ? 'replaceState' : 'pushState']({ ...window.history.state, befake: true, screen: underneath, depth: depth.current }, '', urlFor(underneath));
      key = ++nextKey.current;
      replace = false;
      modalDepth = 1;
    }
    if (screen.key !== undefined && screen.key !== nav.key) scrolls.current[key ?? 0] = scrolls.current[screen.key] ?? 0;
    else if (samePage) scrolls.current[key ?? 0] = scroll;
    const storyScreen = screen.modal && screen.modal.type !== 'story' && samePage ? nav.modal?.type === 'story' ? { modal: nav.modal, key: nav.key ?? 0 } : nav.storyScreen : undefined;
    const next = { ...screen, key, modalDepth, storyScreen }; if (!replace) depth.current++;
    window.history[replace ? 'replaceState' : 'pushState']({ ...window.history.state, befake: true, screen: next, depth: depth.current }, '', urlFor(next)); setNav(next);
  }, [nav]);
  const finishComposer = useCallback(() => {
    // Show Home immediately, then consume the full modal stack in history. A
    // shared-post composer can sit above a share sheet or an existing story.
    const home: Screen = { page: 'home', id: undefined, tab: undefined, index: undefined, source: undefined, modal: undefined, modalDepth: undefined, storyScreen: undefined, key: ++nextKey.current };
    scrolls.current[home.key!] = 0;
    const main = document.querySelector<HTMLElement>('.screen-scroll');
    if (main) main.scrollTop = 0;
    window.history.replaceState({ ...window.history.state, screen: home }, '', urlFor(home));
    setNav(home);
    const steps = Math.min(depth.current, nav.modalDepth ?? 0);
    if (steps) {
      dismissPatch.current = home;
      resetDismissScroll.current = true;
      window.history.go(-steps);
    }
  }, [nav.modalDepth]);
  const back = useCallback(() => { if (depth.current > 0) window.history.back(); else go({ page: 'home' }, true); }, [go]);
  useEffect(() => { const handler = (e: KeyboardEvent) => { if (e.key === 'Escape' && (nav.modal || nav.page !== 'home')) { e.preventDefault(); back(); } }; window.addEventListener('keydown', handler); return () => window.removeEventListener('keydown', handler); }, [nav, back]);
  return <AppContext.Provider value={{ state, dispatch, nav, go, finishComposer, back, open: m => go({ ...nav, modal: m }), toast, scrolls, playback, ready, views }}>{children}<div className={`toast ${message ? 'visible' : ''}`} role="status" aria-live="polite">{message}</div></AppContext.Provider>;
}
export function useApp() { const value = useContext(AppContext); if (!value) throw new Error('Missing BeFake app provider'); return value; }
let nextLocalId = 0;
export function uid(prefix = 'local') { return `${prefix}-${Date.now()}-${++nextLocalId}`; }

// Short-lived screen state survives a trip to a profile or a different tab.
export function useViewState<T>(key: string, initial: T | (() => T)): [T, (next: SetStateAction<T>) => void] {
  const { views } = useApp();
  const read = () => Object.prototype.hasOwnProperty.call(views.current, key) ? views.current[key] as T : typeof initial === 'function' ? (initial as () => T)() : initial;
  const [entry, setEntry] = useState(() => ({ key, value: read() }));
  const value = entry.key === key ? entry.value : read();
  if (entry.key !== key) setEntry({ key, value });
  const set = (next: SetStateAction<T>) => setEntry(previous => {
    const old = previous.key === key ? previous.value : read();
    const value = typeof next === 'function' ? (next as (old: T) => T)(old) : next;
    views.current[key] = value;
    return { key, value };
  });
  return [value, set];
}
