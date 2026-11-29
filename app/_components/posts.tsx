'use client';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { baseFollows, catalogPostIds, likesFor, person, post, postCopy, postId, seededComments, shortCount, taggedPeople, storyAuthorIds, story, type Post } from '../_lib/world';
import { useApp, useViewState } from './context';
import { Avatar, Icon, IconButton, Wordmark } from './ui';
import { ENTE_ID, ENTE_INTRO_ID } from '../_lib/ente';
import { PublishingBanner } from './publishing';

export function openPost(p: Post, go: ReturnType<typeof useApp>['go']) { go({ page: p.type === 'reel' ? 'reels' : 'post', id: p.id }); }
export function FollowButton({ id, compact = false }: { id: number; compact?: boolean }) {
  const { state, dispatch } = useApp(); const following = state.following[id] ?? baseFollows(0, id);
  return <button className={`${compact ? 'follow-compact' : 'button'} ${following ? 'secondary' : 'primary'}`} aria-label={`${following ? 'Unfollow' : 'Follow'} ${person(id).username}`} onClick={() => dispatch({ type: 'follow', id, value: !following })}>{following ? 'Following' : 'Follow'}{following && !compact && <Icon name="down" size={13}/>}</button>;
}
export function StoryTray() {
  const { state, open } = useApp(); const mine = state.stories.filter(s => !s.createdAt || Date.now() - s.createdAt < 86400000);
  const next = mine.find(s => !state.storySeen[s.id]) ?? mine[0];
  const uploading = state.publications.some(p => p.story && p.completedAt === undefined);
  const viewMine = () => open(next ? { type: 'story', id: next.id } : { type: 'create', extra: 'story' });
  return <div className="story-tray"><div className={`story-person ${uploading ? 'story-uploading' : ''}`}><Avatar id={0} size={78} ring={mine.some(s => s.id !== 's-0')} closeFriends={next?.closeFriends} seen={mine.every(s => state.storySeen[s.id])} plus onAdd={() => open({ type: 'create', extra: 'story' })} onClick={viewMine}/><button className="story-name" onClick={viewMine}>{uploading ? 'Sharing…' : 'Your story'}</button></div>{storyAuthorIds(state.storySeen).map(id => <div className="story-person" key={id}><Avatar id={id} size={90} ring seen={state.storySeen[`s-${id}`]} closeFriends={story(id).closeFriends} onClick={() => open({ type: 'story', id: `s-${id}` })}/><span className="story-name">{person(id).username}</span></div>)}</div>;
}
export function PostActions({ p: source, rail = false }: { p: Post; rail?: boolean }) {
  const p = postCopy(source);
  const { state, dispatch, open, toast } = useApp();
  const count = seededComments(p).length + (state.comments[p.id]?.length ?? 0);
  const actions = [
    { key: 'like', icon: 'heart', text: p.actions.like, active: state.liked[p.id], count: shortCount((p.personal ? 0 : likesFor(p)) + (state.liked[p.id] ? 1 : 0)), action: () => { dispatch({ type: 'like', id: p.id }); if (!state.liked[p.id]) toast(p.responses.like); } },
    { key: 'comment', icon: 'comment', text: p.actions.comment, active: false, count: String(count), action: () => open({ type: 'comments', id: p.id }) },
    { key: 'repost', icon: 'repost', text: p.actions.repost, active: state.reposted[p.id] !== undefined, count: String((p.personal ? 0 : p.author === ENTE_ID ? 5 : 7 + p.author) + (state.reposted[p.id] !== undefined ? 1 : 0)), action: () => { dispatch({ type: 'repost', id: p.id }); toast(state.reposted[p.id] !== undefined ? 'Removed from your reposts' : p.responses.repost); } },
    { key: 'share', icon: 'send', text: p.actions.share, active: false, count: String(p.personal ? 0 : p.author === ENTE_ID ? 12 : 3 + p.author * 2), action: () => open({ type: 'share', id: p.id }) },
    { key: 'save', icon: 'bookmark', text: p.actions.save, active: !!state.saved[p.id], count: '', action: () => { dispatch({ type: 'save', id: p.id, collection: !state.saved[p.id] ? p.collection : undefined }); toast(state.saved[p.id] ? 'Removed from saved' : p.responses.save); } },
  ];
  return <div className={rail ? 'reel-actions' : 'post-actions'}>{actions.map(a => { const button = <button key={a.key} className={`post-action action-${a.key} ${a.active ? `active ${a.key}` : ''}`} aria-label={`${a.active && a.key === 'like' ? 'Unlike' : a.active && a.key === 'save' ? 'Unsave' : a.key[0].toUpperCase() + a.key.slice(1)}: ${a.text}`} aria-pressed={['like', 'save', 'repost'].includes(a.key) ? !!a.active : undefined} onClick={a.action} onContextMenu={e => { if (a.key === 'save' || a.key === 'repost') { e.preventDefault(); open({ type: a.key === 'save' ? 'collections' : 'repost', id: p.id }); } }}><span className="action-icon"><Icon name={a.icon} size={rail ? 27 : 25} filled={!!a.active && ['like', 'save'].includes(a.key)}/>{!rail && a.count !== '0' && ['like', 'comment', 'repost', 'share'].includes(a.key) && <span className="inline-count">{a.count}</span>}</span>{rail && a.key !== 'like' && a.count && <span className="action-count">{a.count}</span>}<span className={rail ? "action-bubble" : "action-copy"}>{a.text}</span></button>; return rail && a.key === 'like' ? <div className="reel-like-group" key={a.key}>{button}<button className="action-count like-count" aria-label="View likes" onClick={() => open({ type: 'likes', id: p.id })}>{a.count}</button></div> : button; })}</div>;
}
export function PostCard({ p }: { p: Post }) {
  const { state, dispatch, open, go } = useApp(); const [slide, setSlide] = useViewState(`carousel:${p.id}`, 0), [heart, setHeart] = useState(false), [expanded, setExpanded] = useViewState(`caption:${p.id}`, false);
  const caption = useRef<HTMLDivElement>(null), [captionClipped, setCaptionClipped] = useState(false);
  useLayoutEffect(() => {
    const element = caption.current; if (!element || expanded) return;
    let active = true;
    const measure = () => { if (active) setCaptionClipped(element.scrollHeight > element.clientHeight + 1); };
    measure();
    const observer = new ResizeObserver(measure); observer.observe(element);
    void document.fonts.ready.then(measure);
    return () => { active = false; observer.disconnect(); };
  }, [p.id, p.caption, expanded]);
  const media = useRef<HTMLDivElement>(null);
  const carousel = useRef<HTMLDivElement>(null), currentSlide = useRef(slide), slideTimer = useRef<ReturnType<typeof setTimeout>>();
  const pointer = useRef({ id: -1, x: 0, y: 0, last: 0, at: 0, left: 0, moved: false, dragging: false, vertical: false });
  const [sliding, setSliding] = useState(false);
  currentSlide.current = slide;
  const finishSliding = () => {
    clearTimeout(slideTimer.current);
    slideTimer.current = setTimeout(() => {
      if (pointer.current.dragging) return;
      carousel.current?.style.removeProperty('scroll-snap-type');
      setSliding(false);
    }, 160);
  };
  const goToSlide = (index: number) => {
    const track = carousel.current; if (!track) return;
    const next = Math.max(0, Math.min(p.slides.length - 1, index));
    track.scrollTo({ left: next * (track.clientWidth + 8), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  const releaseDrag = (cancelled = false) => {
    const gesture = pointer.current, track = carousel.current;
    const wasDragging = gesture.dragging;
    gesture.id = -1; gesture.dragging = false;
    if (!track || !wasDragging) return;
    track.classList.remove('dragging');
    const step = track.clientWidth + 8, distance = track.scrollLeft - gesture.left;
    const start = Math.round(gesture.left / step);
    let target = Math.round(track.scrollLeft / step);
    if (!cancelled && target === start && (Math.abs(distance) > step * .2 || (Math.abs(distance) > 18 && Date.now() - gesture.at < 250))) target += Math.sign(distance);
    goToSlide(target);
    finishSliding();
  };
  const startPointer = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest('button')) return;
    const track = carousel.current;
    if (track && event.pointerType !== 'touch') {
      // Stop an unfinished snap so a new drag starts at the visible position.
      track.scrollTo({ left: track.scrollLeft, behavior: 'instant' });
    }
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, last: pointer.current.last, at: Date.now(), left: track?.scrollLeft ?? 0, moved: false, dragging: false, vertical: false };
  };
  const movePointer = (event: PointerEvent<HTMLDivElement>) => {
    const gesture = pointer.current;
    if (gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 6) { gesture.moved = true; gesture.last = 0; }
    const track = carousel.current;
    // Touch and trackpad scrolling keep the browser's native inertia and snap.
    if (!track || event.pointerType === 'touch' || gesture.vertical) return;
    if (!gesture.dragging) {
      if (Math.abs(dy) > 6 && Math.abs(dy) > Math.abs(dx)) { gesture.vertical = true; return; }
      if (Math.abs(dx) <= 6 || Math.abs(dx) <= Math.abs(dy)) return;
      gesture.dragging = true;
      track.style.scrollSnapType = 'none';
      track.classList.add('dragging');
      clearTimeout(slideTimer.current); setSliding(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    event.preventDefault();
    track.scrollLeft = Math.max(0, Math.min(track.scrollWidth - track.clientWidth, gesture.left - dx));
  };
  useLayoutEffect(() => {
    const track = carousel.current; if (!track) return;
    const restoreSlide = () => {
      pointer.current.id = -1; pointer.current.dragging = false;
      track.classList.remove('dragging'); track.style.removeProperty('scroll-snap-type');
      track.scrollTo({ left: Math.min(currentSlide.current, p.slides.length - 1) * (track.clientWidth + 8), behavior: 'instant' });
    };
    restoreSlide();
    const observer = new ResizeObserver(restoreSlide); observer.observe(track);
    return () => { observer.disconnect(); clearTimeout(slideTimer.current); };
  }, [p.id, p.slides.length]);
  useEffect(() => {
    const cancel = () => releaseDrag(true);
    const hide = () => { if (document.hidden) cancel(); };
    window.addEventListener('blur', cancel); document.addEventListener('visibilitychange', hide);
    return () => { window.removeEventListener('blur', cancel); document.removeEventListener('visibilitychange', hide); };
  }, [p.id, p.slides.length]);
  const heartTimer = useRef<ReturnType<typeof setTimeout>>();
  const author = person(p.author); const doubleLike = () => { dispatch({ type: 'like', id: p.id, value: true }); setHeart(true); clearTimeout(heartTimer.current); heartTimer.current = setTimeout(() => setHeart(false), 850); };
  useEffect(() => () => clearTimeout(heartTimer.current), []);
  useEffect(() => { setHeart(false); }, [p.id]);
  const photoMusic = p.type === 'post' && p.personal && p.audio !== 'original audio';
  return <article className={`post-card ${p.type === 'reel' ? 'reel-card' : ''}`} data-post-id={p.id}>
    <div className="post-header"><Avatar id={p.author} size={34} onClick={() => go({ page: 'profile', id: String(p.author) })}/><div className="post-byline"><button className="username" onClick={() => go({ page: 'profile', id: String(p.author) })}>{author.username}</button><div className="post-metadata">{p.author === ENTE_ID ? <span className="post-location">Suggested for you</span> : <button className="post-location" onClick={() => go(p.type === 'reel' || photoMusic ? { page: 'audio', id: p.audio, source: `audio:${p.audioAuthor ?? p.author}` } : { page: 'location', id: p.location })}>{p.type === 'reel' || photoMusic ? <><Icon name="music" size={11}/><span>{p.audio}</span></> : p.location || author.city}</button>}{photoMusic && <><span aria-hidden="true">·</span><button className="post-location" onClick={() => go({ page: 'location', id: p.location })}>{p.location || author.city}</button></>}</div></div>{p.author !== 0 && !(state.following[p.author] ?? baseFollows(0, p.author)) && <button className="text-button small" onClick={() => dispatch({ type: 'follow', id: p.author, value: true })}>Follow</button>}<IconButton icon="options" label={`More options for ${author.username}'s post`} onClick={() => open({ type: 'postMenu', id: p.id })}/></div>
    <div ref={media} className={`post-media ${sliding ? 'sliding' : ''}`} data-horizontal-gesture={p.slides.length > 1 ? 'carousel' : undefined} onPointerDown={startPointer} onPointerMove={movePointer} onPointerUp={e => {
      const gesture = pointer.current;
      if (gesture.id !== e.pointerId) return;
      const tapped = !gesture.moved && !(e.target as Element).closest('button') && Date.now() - gesture.at < 500;
      releaseDrag();
      if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
      if (tapped) { const now = Date.now(); if (now - gesture.last < 280) { doubleLike(); gesture.last = 0; } else gesture.last = now; }
    }} onPointerCancel={() => { pointer.current.last = 0; releaseDrag(true); }} onLostPointerCapture={e => { if (pointer.current.id === e.pointerId) releaseDrag(true); }}>
      {p.slides.length > 1 ? <div className="post-carousel" ref={carousel} role="region" aria-label="Post photos" tabIndex={0} onKeyDown={e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); goToSlide(slide + (e.key === 'ArrowRight' ? 1 : -1)); } }} onScroll={e => {
        const track = e.currentTarget, next = Math.max(0, Math.min(p.slides.length - 1, Math.round(track.scrollLeft / (track.clientWidth + 8))));
        if (next !== currentSlide.current) { currentSlide.current = next; setSlide(next); }
        setSliding(true); if (!pointer.current.dragging) finishSliding();
      }}>{p.slides.map((text, i) => <div className="post-slide" key={i} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${p.slides.length}`} aria-hidden={slide !== i}><p>{text}</p></div>)}</div> : <div className="post-slide"><p>{p.slides[0]}</p></div>}
      {p.slides.length > 1 && <span className="slide-count">{slide + 1}/{p.slides.length}</span>}
      {taggedPeople(p).length > 0 && <button className="media-tags" aria-label="People in this post" onClick={() => open({ type: 'taggedPeople', id: p.id })}><Icon name="tagged" size={17}/></button>}
      {p.type === 'reel' && <button className="watch-reel" onClick={() => go({ page: 'reels', id: p.id })}><Icon name="reels" size={22}/><span className="sr-only">Watch reel</span></button>}
      {heart && <span className="big-heart"><Icon name="heart" size={88} filled/></span>}
    </div>
    <div className="post-footer">{p.slides.length > 1 && <div className="pagination">{p.slides.map((_, i) => <button key={i} className={slide === i ? 'selected' : ''} aria-label={`Go to slide ${i + 1}`} onClick={() => goToSlide(i)}/>)}</div>}<PostActions p={p}/>
      <div ref={caption} className={`caption ${expanded ? 'expanded' : ''}`}><button className="username" onClick={() => go({ page: 'profile', id: String(p.author) })}>{author.username}</button>{' '}{p.caption}{captionClipped && !expanded && <button className="muted caption-more" aria-label="Show full caption" aria-expanded={false} onClick={() => setExpanded(true)}> more</button>}</div>
    </div>
  </article>;
}
export function PostGrid({ ids, source }: { ids: string[]; source?: string }) { const { state, go } = useApp(); return <div className="post-grid">{ids.map(id => { const p = post(id, state.posts); if (!p) return null; return <button key={id} className="grid-tile" onClick={() => go({ page: p.type === 'reel' ? 'reels' : 'post', id: p.id, source })} aria-label={`Open ${p.type}: ${p.slides[0]}`}><span>{p.slides[0]}</span>{p.pinned && <span className="tile-pinned" aria-label="Pinned post"><Icon name="pushpin" size={14}/></span>}{(p.type === 'reel' || p.slides.length > 1) && <Icon className="tile-type" name={p.type === 'reel' ? 'reels' : 'copy'} size={17}/>}</button>; })}</div>; }

// Keep this mounted while the visit initializes, so the decoded logo survives startup.
export function HomeHeader() {
  const { ready, open, go } = useApp();
  return <header className="home-header">{ready && <IconButton icon="plus" label="Create a post, reel, or story" onClick={() => open({ type: 'create' })}/>}<button className="wordmark" disabled={!ready} aria-label="BeFake feed options" onClick={() => open({ type: 'feedMenu' })}><Wordmark decorative/></button>{ready && <IconButton icon="heart" label="Notifications" onClick={() => go({ page: 'activity' })}/>}</header>;
}
export function Home() {
  const { state, nav } = useApp(); const [refreshing, setRefreshing] = useState(false);
  const pull = useRef({ y: 0, active: false });
  const refresh = () => { setRefreshing(true); window.location.reload(); };
  return <div className="home-feed" onTouchStart={e => { pull.current = { y: e.touches[0].clientY, active: (document.querySelector('.screen-scroll')?.scrollTop ?? 0) < 5 }; }} onTouchEnd={e => { if (pull.current.active && e.changedTouches[0].clientY - pull.current.y > 90) refresh(); }}>
      <StoryTray/>{refreshing && <div className="refresh-indicator"><span className="spinner"/></div>}
      {state.publications.filter(p => p.completedAt === undefined || p.story).map(p => <PublishingBanner key={p.id} publication={p}/>)}
      {state.posts.map(p => <PostCard key={p.id} p={p}/>)}
      <VirtualFeed following={nav.tab === 'following'}/>
    </div>;
}
function VirtualFeed({ following }: { following: boolean }) {
  const { state, nav, scrolls, ready } = useApp(); const ref = useRef<HTMLDivElement>(null);
  const [estimatedHeight, setEstimatedHeight] = useState(() => !ready ? 720 : Math.min(window.innerWidth, 430) * 1.25 + 153);
  const [heights, setHeights] = useState<Record<number, number>>({});
  const [windowRange, setWindowRange] = useState(() => {
    const start = Math.max(0, Math.floor((scrolls.current[nav.key ?? 0] ?? 0) / estimatedHeight) - 2);
    return { start, total: Math.max(25, start + 20) };
  });
  const { start, total } = windowRange;
  const available = useMemo(() => catalogPostIds().filter(id => {
    const p = post(id)!;
    return !state.hidden[id] && (!following || (state.following[p.author] ?? baseFollows(0, p.author)));
  }), [following, state.hidden, state.following]);
  // Captions change card height. Position rows using their measured height so
  // expanding a caption moves the next post down instead of clipping the text.
  const offsets = useMemo(() => {
    const values = [0];
    for (let i = 0; i < total; i++) values.push(values[i] + (heights[i] ?? estimatedHeight));
    return values;
  }, [total, heights, estimatedHeight]);
  useLayoutEffect(() => {
    const feed = ref.current; if (!feed) return;
    let width = 0;
    const measureWidth = () => {
      if (width === feed.clientWidth) return;
      width = feed.clientWidth; setEstimatedHeight(width * 1.25 + 153); setHeights({});
    };
    measureWidth(); const observer = new ResizeObserver(measureWidth); observer.observe(feed);
    return () => observer.disconnect();
  }, [available]);
  useLayoutEffect(() => {
    const feed = ref.current, root = feed?.closest('.screen-scroll'); if (!feed || !root) return;
    const update = () => {
      const top = feed.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop;
      const position = Math.max(0, root.scrollTop - top);
      let low = 0, high = offsets.length - 1;
      while (low < high) { const mid = Math.ceil((low + high) / 2); if (offsets[mid] <= position) low = mid; else high = mid - 1; }
      const start = Math.max(0, low - 2);
      setWindowRange(old => {
        const total = Math.max(old.total, start + 20);
        return old.start === start && old.total === total ? old : { start, total };
      });
    };
    update(); root.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update); observer.observe(root);
    return () => { root.removeEventListener('scroll', update); observer.disconnect(); };
  }, [offsets]);
  useLayoutEffect(() => {
    const rows = Array.from(ref.current?.children ?? []) as HTMLElement[];
    const measure = () => setHeights(old => {
      const next = { ...old }; let changed = false;
      for (const row of rows) {
        const index = Number(row.dataset.index), height = row.getBoundingClientRect().height;
        if (height > 0 && next[index] !== height) { next[index] = height; changed = true; }
      }
      return changed ? next : old;
    });
    measure(); const observer = new ResizeObserver(measure); rows.forEach(row => observer.observe(row));
    return () => observer.disconnect();
  }, [start, available, estimatedHeight]);
  const repeating = available.filter(id => id !== ENTE_INTRO_ID);
  const item = (index: number) => post(index < available.length ? available[index] : repeating.length ? repeating[(index - available.length) % repeating.length] : available[0])!;
  if (!available.length) return <div className="empty-state"><p>No posts here yet.</p><p className="muted">Follow a few people to see them here.</p></div>;
  return <div className="virtual-feed" ref={ref} style={{ height: offsets[total] }}>{Array.from({ length: 9 }, (_, i) => start + i).map(i => <div className="virtual-post" key={i} data-index={i} style={{ top: offsets[i] }}><PostCard p={item(i)}/></div>)}</div>;
}
