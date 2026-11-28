'use client';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { AppProvider, useApp, type Screen } from './context';
import { TabBar, mainTabs } from './tab-bar';
import { Home, HomeHeader } from './posts';
import { Reels } from './reels';
import { Activity, ContentDestination, Explore, PostDetail, Profile, Saved } from './screens';
import { Inbox, Thread } from './messages';
import { Modals } from './modals';
import { useMobileViewport, useTabSwipe } from './mobile';

function App() {
  const { nav, go, scrolls, ready } = useApp(); const scroll = useRef<HTMLElement>(null); const tabScreens = useRef<Record<string, Screen>>({});
  useEffect(() => { if (!nav.modal && (nav.page !== 'reels' || !nav.id && !nav.source) && ['home', 'reels', 'inbox', 'explore', 'profile'].includes(nav.page) && (nav.page !== 'profile' || nav.id === '0')) tabScreens.current[nav.page] = nav; }, [nav]);
  useLayoutEffect(() => { const content = document.querySelector('.app-content'); if (nav.modal) content?.setAttribute('inert', ''); else content?.removeAttribute('inert'); }, [nav.modal]);
  const previousView = useRef<Screen>();
  useLayoutEffect(() => {
    const previous = previousView.current;
    previousView.current = nav;
    // Sheets share the live feed. Restoring it on dismissal can race history's
    // scroll restoration and virtual-window updates, jumping back to the top.
    const sameContent = previous?.page === nav.page && previous.id === nav.id && previous.tab === nav.tab;
    if (sameContent && (previous.modal || nav.modal)) return;
    if (scroll.current) scroll.current.scrollTop = scrolls.current[nav.key ?? 0] ?? 0;
  }, [nav.key, scrolls, ready]);
  useMobileViewport();
  const rootTab = mainTabs.indexOf(nav.page);
  useTabSwipe(scroll, ready && !nav.modal && rootTab >= 0 && (nav.page !== 'profile' || !nav.id || nav.id === '0') && (nav.page !== 'reels' || !nav.id && !nav.source), nav.page, step => {
    const page = mainTabs[rootTab + step]; if (page) go(tabScreens.current[page] ?? { page, id: page === 'profile' ? '0' : undefined });
  });
  const screen = !ready ? <div className="app-startup" role="status" aria-label="Loading BeFake"/> : nav.page === 'home' ? <Home/> : nav.page === 'reels' ? <Reels/> : nav.page === 'profile' ? <Profile/> : nav.page === 'explore' ? <Explore/> : nav.page === 'activity' ? <Activity/> : nav.page === 'inbox' ? <Inbox/> : nav.page === 'thread' ? <Thread/> : nav.page === 'saved' || nav.page === 'collection' ? <Saved/> : nav.page === 'post' ? <PostDetail/> : <ContentDestination/>;
  const selectedTab = nav.page === 'profile' && nav.id && nav.id !== '0' ? -1 : rootTab;
  return <div className="app-shell" data-page={nav.page} aria-busy={!ready}>
    <div className={`app-content ${nav.page !== 'thread' ? 'has-tab-bar' : ''}`}>
      <main className={`screen-scroll ${nav.page === 'reels' || nav.page === 'thread' ? 'fixed-screen' : ''}`} ref={scroll} id="main-content">{(!ready || nav.page === 'home') && <HomeHeader/>}{screen}</main>
      {ready && nav.page !== 'thread' && <TabBar selected={selectedTab} inactive={!!nav.modal} onSelect={page => {
        const active = selectedTab === mainTabs.indexOf(page);
        if (active && !(page === 'reels' && (nav.id || nav.source)) && scroll.current) scroll.current.scrollTo({ top: 0, behavior: 'smooth' });
        else go(tabScreens.current[page] ?? { page, id: page === 'profile' ? '0' : undefined });
      }}/>}
    </div>
    {ready && <Modals/>}
  </div>;
}
export default function BeFake() { return <AppProvider><App/></AppProvider>; }
