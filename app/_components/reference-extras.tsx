'use client';
import { useState } from 'react';
import { type WorldState } from '../_lib/state';
import { MAIN_PEOPLE, person, profilePostIds } from '../_lib/world';
import { useApp, useViewState, type Modal } from './context';
import { Avatar, Icon, IconButton, Sheet } from './ui';
import { FollowButton } from './posts';
import { FriendMap } from './friend-map';

export function profileSteps(state: WorldState): { title: string; done: boolean; modal: Modal['type'] }[] {
  return [
    { title: 'Add your name', done: !!state.profile.name, modal: 'editProfile' },
    { title: 'Add a bio', done: !!state.profile.bio, modal: 'editProfile' },
    { title: 'Choose a profile picture', done: true, modal: 'editProfile' },
    { title: 'Find your friends', done: true, modal: 'discoverPeople' },
    { title: 'Share your first post', done: state.posts.length > 0, modal: 'create' },
    { title: 'Share a note', done: !!state.note, modal: 'note' },
    { title: 'Add a banner', done: !!state.profile.banner, modal: 'banners' },
    { title: 'Create a story highlight', done: state.highlights.length > 0, modal: 'newHighlight' },
  ];
}
export function SuggestedAccounts({ full = false }: { full?: boolean }) {
  const { go } = useApp();
  const [dismissed, setDismissed] = useViewState<number[]>('suggested-dismissed', []);
  const [hidden, setHidden] = useViewState('suggested-hidden', false);
  const ids = MAIN_PEOPLE.slice(8, full ? 32 : 16).map(p => p.id).filter(id => !dismissed.includes(id));
  if (!full && (hidden || !ids.length)) return null;
  return <section className={`suggested-accounts ${full ? 'all-suggestions' : ''}`}>
    {!full && <div className="suggested-heading"><strong>Suggested for you</strong><IconButton icon="close" label="Hide suggested accounts" onClick={() => setHidden(true)}/></div>}
    <div className="suggested-cards">{ids.map(id => <div className="suggested-card" key={id}>
      <IconButton className="dismiss-suggestion" icon="close" label={`Dismiss ${person(id).username}`} onClick={() => setDismissed(old => [...old, id])}/>
      <button className="suggested-person" onClick={() => go({ page: 'profile', id: String(id) })}><Avatar id={id} size={80}/><strong>{person(id).name}</strong><small>Followed by jules.jpeg</small></button>
      <FollowButton id={id}/>
    </div>)}</div>
    {full && !ids.length && <p className="sheet-description">You’ve seen all the suggestions.</p>}
  </section>;
}
const extraTypes = ['profileSetup', 'banners', 'dashboard', 'discoverPeople', 'threads', 'friendMap', 'inboxOptions', 'inboxFilter'];
export const isReferenceExtra = (type: string) => extraTypes.includes(type);

export function ReferenceExtras() {
  const { nav, state, dispatch, open, go, back, toast } = useApp();
  const [banner, setBanner] = useState(state.profile.banner ?? '');
  const type = nav.modal?.type;
  const row = (label: string, icon: string, action: () => void) => <button className="menu-item" onClick={action}><Icon name={icon}/><span>{label}</span></button>;
  if (type === 'discoverPeople') return <Sheet title="Discover people" full><div className="sheet-scroll"><SuggestedAccounts full/></div></Sheet>;
  if (type === 'profileSetup') return <Sheet title="Complete your profile" full><div className="sheet-scroll setup-list"><p className="sheet-description">Make this space yours.</p>{profileSteps(state).map(step => <button className="setup-step" key={step.title} onClick={() => open({ type: step.modal })}><span className={`setup-check ${step.done ? 'done' : ''}`}>{step.done && <Icon name="check" size={17}/>}</span><strong>{step.title}</strong><Icon name="right" size={17}/></button>)}</div></Sheet>;
  if (type === 'banners') return <Sheet title="Add banners"><form className="banner-form" onSubmit={e => { e.preventDefault(); dispatch({ type: 'banner', text: banner }); back(); }}><p>One more thing about you.</p><div className="banner-choices">{['Open to coffee plans', 'Chicago', 'Currently reading', 'Here for the dogs'].map(text => <button type="button" aria-pressed={banner === text} className={banner === text ? 'selected' : ''} key={text} onClick={() => setBanner(text)}>{text}</button>)}</div><input aria-label="Profile banner" placeholder="Write your own" maxLength={40} value={banner} onChange={e => setBanner(e.target.value)}/><button className="button primary full" type="submit">Done</button>{state.profile.banner && <button type="button" className="text-button" onClick={() => { dispatch({ type: 'banner', text: '' }); back(); }}>Remove banner</button>}</form></Sheet>;
  if (type === 'dashboard') {
    const views = Object.values(state.storyViewers).reduce((sum, ids) => sum + ids.length, 0);
    return <Sheet title="Your dashboard" full><div className="sheet-scroll dashboard-content"><div className="dashboard-period"><strong>Insights</strong><span>Last 30 days</span></div><div className="dashboard-metrics"><div><strong>{views}</strong><span>Story views</span></div><div><strong>{state.posts.length + profilePostIds(0).length}</strong><span>Posts and reels</span></div><div><strong>{state.stories.length}</strong><span>Stories shared</span></div></div>{row('Your posts', 'grid', () => go({ page: 'profile', id: '0' }))}{row('Notifications', 'heart', () => go({ page: 'activity' }))}{row('Create something', 'plus', () => open({ type: 'create' }))}</div></Sheet>;
  }
  if (type === 'threads') return <Sheet title="Threads" full><div className="sheet-scroll"><p className="sheet-description">A few thoughts from the same people.</p>{[[0, state.note || 'i should probably go to bed'], [2, 'does anyone actually know what we’re doing saturday'], [3, 'saw a dog on the train. good day.']].map(([id, text]) => <div className="demo-thread" key={id}><Avatar id={Number(id)} size={38} onClick={() => go({ page: 'profile', id: String(id) })}/><div><button className="username" onClick={() => go({ page: 'profile', id: String(id) })}>{person(Number(id)).username}</button><p>{text}</p><button className="text-button small" onClick={() => Number(id) === 0 ? open({ type: 'note' }) : go({ page: 'thread', id: String(id) })}>{Number(id) === 0 ? 'Edit your note' : 'Reply in a message'}</button></div></div>)}</div></Sheet>;
  if (type === 'friendMap') return <FriendMap/>;
  if (type === 'inboxFilter') return <Sheet title="Filter messages">{row('All messages', 'comment', () => go({ page: 'inbox', tab: 'primary' }))}{row('Unread', 'eye', () => go({ page: 'inbox', tab: 'unread' }))}</Sheet>;
  if (type === 'inboxOptions') return <Sheet title="Messages">{row('Mark all as read', 'check', () => { Object.keys(state.messages).forEach(thread => dispatch({ type: 'readThread', thread })); back(); toast('All messages marked as read'); })}{row('Message requests', 'send', () => open({ type: 'requests' }))}{row('New message', 'compose', () => open({ type: 'newMessage' }))}</Sheet>;
  return null;
}
