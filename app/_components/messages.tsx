'use client';
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { person, post, relativeTime, ONLINE_FRIENDS, isFriendOnline } from '../_lib/world';
import { FRIEND_NOTES, isStoryReply, messagePreview } from '../_lib/conversations';
import { type Message } from '../_lib/state';
import { uid, useApp, useViewState } from './context';
import { Avatar, Empty, Header, Icon, IconButton } from './ui';
import { openPost } from './posts';
import { VoiceBubble } from './message-extras';
import { keepInputFocus, MessageGesture } from './mobile';

export function Inbox() {
  const { state, go, open } = useApp();
  const [query, setQuery] = useViewState('inbox-query', '');
  const threads = Object.entries(state.messages)
    .sort((a, b) => (b[1].at(-1)?.at ?? 0) - (a[1].at(-1)?.at ?? 0))
    .filter(([id]) => (id === 'weekend' ? 'saturday maybe' : person(Number(id)).name + person(Number(id)).username).toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <header className="inbox-header"><button className="inbox-account" onClick={() => open({ type: 'account' })}>avery.jpg<Icon name="down" size={15}/></button><IconButton icon="compose" label="New message" onClick={() => open({ type: 'newMessage' })}/></header>
    <div className="inbox-search search-input"><Icon name="search" size={20}/><input aria-label="Search messages" placeholder="Search" value={query} onChange={e => setQuery(e.target.value)}/>{query && <IconButton icon="close" label="Clear message search" onClick={() => setQuery('')}/>}</div>
    <div className="notes-row">
      <button onClick={() => open({ type: 'note' })}><span className="note-bubble">{state.note || 'Share a thought…'}</span><Avatar id={0} size={78}/><span>Your note</span><small className="note-location"><Icon name="pin" size={10}/>Location off</small></button>
      <button className="map-note" onClick={() => open({ type: 'friendMap' })}><img className="map-globe" src="/map/earth.png" width={78} height={78} alt="" draggable={false}/><span>Map</span></button>
      {[...ONLINE_FRIENDS, 6, 7].map(id => <button key={id} onClick={() => open({ type: 'noteReply', id: String(id) })}><span className="note-bubble">{FRIEND_NOTES[id]}</span><Avatar id={id} size={78} online={isFriendOnline(id)}/><span>{person(id).name.split(' ')[0]}</span></button>)}
    </div>
    <div className="inbox-section-heading"><h1>Messages<Icon name="notificationsOff" size={17}/></h1><button onClick={() => open({ type: 'requests' })}>Requests</button></div>
    {threads.length ? threads.map(([id, messages]) => { const last = messages.at(-1); return <button className="thread-row" key={id} onClick={() => go({ page: 'thread', id })}>{id === 'weekend' ? <span className="group-avatar"><Avatar id={2} size={42}/><Avatar id={1} size={42}/></span> : <Avatar id={Number(id)} size={56} online={isFriendOnline(Number(id))}/>}<span className="thread-preview"><strong>{id === 'weekend' ? 'saturday maybe' : person(Number(id)).name}</strong><span>{last?.from === 0 ? 'You: ' : ''}{messagePreview(last, state.posts)} <span className="muted">· {relativeTime(last?.at)}</span></span></span></button>; }) : <Empty icon="send" title={query ? "No conversations found" : "No messages yet"} text={query ? "Try a friend’s name." : "Start a conversation with a friend."}/>}
  </>;
}
function joinsMessage(previous: Message | undefined, next: Message | undefined) {
  return !!previous && !!next && previous.from === next.from && next.at >= previous.at && next.at - previous.at < 300000
    && !!previous.text && !!next.text && !previous.postId && !next.postId && !previous.replyTo && !next.replyTo && !previous.reaction && !next.reaction
    && new Date(previous.at).toDateString() === new Date(next.at).toDateString();
}
function messageDate(at: number) {
  const date = new Date(at), today = new Date(), yesterday = new Date(); yesterday.setDate(today.getDate() - 1);
  const day = date.toDateString() === today.toDateString() ? 'Today' : date.toDateString() === yesterday.toDateString() ? 'Yesterday' : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${day} ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
}
export function Thread() {
  const { nav, state, go, dispatch, open, back } = useApp(); const id = nav.id ?? '2', group = id === 'weekend', who = group ? 2 : Number(id), p = person(who);
  const [text, setText] = useViewState(`dm-draft:${id}`, ''), [reply, setReply] = useViewState<Message | null>(`dm-reply:${id}`, null), [emoji, setEmoji] = useState(false);
  const messages = state.messages[id] ?? [];
  useEffect(() => { if (nav.source?.startsWith('reply:')) { const m = (state.messages[id] ?? []).find(m => m.id === nav.source?.slice(6)); if (m) { setReply(m); input.current?.focus({ preventScroll: true }); } go({ ...nav, source: undefined }, true); } }, [nav.source]);
  const list = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null), pinned = useRef(true), lastMessage = useRef<string>();
  useLayoutEffect(() => { pinned.current = true; if (list.current) list.current.scrollTop = list.current.scrollHeight; }, [id]);
  useLayoutEffect(() => {
    const last = messages.at(-1);
    if (list.current && (pinned.current || last?.from === 0 && last.id !== lastMessage.current)) { list.current.scrollTop = list.current.scrollHeight; pinned.current = true; }
    lastMessage.current = last?.id;
    dispatch({ type: 'readThread', thread: id });
  }, [id, messages.length, dispatch]);
  useEffect(() => {
    const el = list.current; if (!el) return;
    const observer = new ResizeObserver(() => { if (pinned.current) el.scrollTop = el.scrollHeight; }); observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const send = (e: React.FormEvent) => { e.preventDefault(); if (!text.trim()) return; input.current?.focus({ preventScroll: true }); dispatch({ type: 'send', thread: id, message: { id: uid('dm'), from: 0, text: text.trim().slice(0, 2000), at: Date.now(), replyTo: reply?.id } }); setText(''); setReply(null); setEmoji(false); };
  const waiting = state.pending.some(e => e.thread === id && e.kind === 'message');
  return <div className="conversation"><header className="thread-header"><IconButton icon="back" label="Back" onClick={back}/><Avatar id={who} size={34} online={!group && isFriendOnline(who)} onClick={() => group ? open({ type: 'groupMembers' }) : go({ page: 'profile', id: String(who) })}/><button className="thread-person" onClick={() => open({ type: group ? 'groupMembers' : 'conversationDetails', id })}><strong>{group ? 'saturday maybe' : p.name}</strong><span>{group ? 'You, Mia, Jules, Sam' : isFriendOnline(who) ? 'Active now' : who === 6 ? 'Active yesterday' : 'Active today'}</span></button><IconButton icon="phone" label="Audio call" onClick={() => open({ type: 'call', id, extra: 'audio' })}/><IconButton icon="video" label="Video call" onClick={() => open({ type: 'call', id, extra: 'video' })}/></header>
    <div className="message-scroll" ref={list} onScroll={e => { const el = e.currentTarget; pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 64; }}><div className="conversation-intro"><Avatar id={who} size={76}/><h2>{group ? 'saturday maybe' : p.name}</h2><p>{group ? 'Mia, Jules, Sam and you' : `${p.username} · BeFake`}</p><button className="button secondary" onClick={() => group ? open({ type: 'groupMembers' }) : go({ page: 'profile', id: String(who) })}>{group ? 'View members' : 'View profile'}</button></div>
      {messages.map((m, i) => { const linked = m.postId ? post(m.postId, state.posts) : undefined; const replied = m.replyTo ? messages.find(x => x.id === m.replyTo) : undefined; const previous = messages[i - 1], joinedBefore = joinsMessage(previous, m), joinedAfter = joinsMessage(m, messages[i + 1]); const showDate = !previous || m.at - previous.at > 1800000 || new Date(previous.at).toDateString() !== new Date(m.at).toDateString(); return <Fragment key={m.id}>{showDate && <div className="conversation-date">{messageDate(m.at)}</div>}<div className={`message-row ${m.from === 0 ? 'outgoing' : 'incoming'} ${joinedBefore ? 'joined-before' : ''} ${joinedAfter ? 'joined-after' : ''}`}>{m.from !== 0 && (joinedAfter ? <span className="message-avatar-space" aria-hidden="true"/> : <Avatar id={m.from} size={25} onClick={() => go({ page: 'profile', id: String(m.from) })}/>)}<MessageGesture messageId={m.id} disabled={!!nav.modal} onMenu={() => open({ type: 'messageMenu', id: m.id, extra: id })} onReply={() => { setReply(m); input.current?.focus({ preventScroll: true }); }}>{group && m.from !== 0 && !joinedBefore && <small className="message-sender">{person(m.from).name.split(' ')[0]}</small>}{m.call && <button className="message-call" onClick={() => open({ type: 'call', id, extra: m.call })}><Icon name={m.call === 'video' ? 'video' : 'phone'}/><span>{m.call === 'video' ? 'Video' : 'Audio'} call<small>{m.callResult ?? 'No answer'} · Tap to call again</small></span></button>}{m.attachment?.kind === 'voice' && <VoiceBubble text={m.attachment.text}/>} {m.attachment?.kind === 'photo' && <button className="dm-photo" onClick={() => open({ type: 'messageMedia', id: m.id, extra: id })}>{m.attachment.text}</button>}{m.attachment?.kind === 'sticker' && <span className="dm-sticker">{m.attachment.text}</span>}{replied && <div className="reply-preview">{messagePreview(replied, state.posts)}</div>}{m.profileId !== undefined && <button className="shared-profile" onClick={() => go({ page: 'profile', id: String(m.profileId) })}><Avatar id={m.profileId} size={60}/><strong>{person(m.profileId).username}</strong><span>View profile</span></button>}{m.storyText && <button className="story-message" onClick={() => m.storyId && open({ type: 'story', id: m.storyId, extra: `slide:${m.storySlide ?? 0}` })}><small>{isStoryReply(m) ? 'Replied to a story' : 'Shared a story'}</small><p>{m.storyText}</p></button>}{m.noteText && <div className="story-message"><small>Replied to a note</small><p>{m.noteText}</p></div>}{m.postId && (linked ? <button className="shared-post" onClick={() => openPost(linked, go)}><span className="shared-post-author"><Avatar id={linked.author} size={20}/>{person(linked.author).username}<Icon name={linked.type === 'reel' ? 'reels' : 'grid'} size={14}/></span><span className="shared-post-body">{linked.slides[0]}</span><span className="shared-post-caption">{linked.caption}</span></button> : <div className="message-bubble unavailable">Post unavailable</div>)}{m.text && <button className="message-bubble" onDoubleClick={() => dispatch({ type: 'react', thread: id, id: m.id, reaction: '❤️' })}>{m.text}</button>}{m.edited && <small className="message-status">Edited</small>}{m.reaction && <button className="message-reaction" aria-label="Remove message reaction" onClick={() => dispatch({ type: 'react', thread: id, id: m.id, reaction: m.reaction })}>{m.reaction}</button>}<button className="message-options" aria-label={`Actions for message ${i + 1}`} onClick={() => open({ type: 'messageMenu', id: m.id, extra: id })}><Icon name="more" size={16}/></button>{m.from === 0 && i === messages.length - 1 && <small className="message-status">{m.seen ? 'Seen' : 'Sent'}</small>}</MessageGesture></div></Fragment>; })}
      {waiting && <div className="typing"><Avatar id={who} size={25}/><span><i/><i/><i/></span></div>}
    </div>
    {reply && <div className="replying-bar" onPointerDown={keepInputFocus}><span>Replying to {reply.from === 0 ? 'yourself' : person(reply.from).name}<small>{messagePreview(reply, state.posts)}</small></span><IconButton icon="close" label="Cancel reply" onClick={() => setReply(null)}/></div>}
    {emoji && <div className="emoji-row">{['❤️', '😂', '😭', '👀', '🫶', '👍', '💀', '✨'].map(e => <button key={e} onClick={() => { setText(v => v + e); input.current?.focus({ preventScroll: true }); }}>{e}</button>)}</div>}
    <form className="message-composer" onPointerDown={keepInputFocus} onSubmit={send}>
      <button type="button" className="composer-circle" aria-label="Send a photo" onClick={() => open({ type: 'attachment', id, extra: 'photo' })}><Icon name="camera" size={22}/></button>
      <input ref={input} value={text} onChange={e => setText(e.target.value)} placeholder="Message…" aria-label="Message" enterKeyHint="send" autoComplete="off" maxLength={2000}/>
      {text.trim() ? <button type="submit" className="message-send" aria-label="Send message"><Icon name="send" size={22} filled/></button> : <>
        <IconButton icon="mic" label="Send a voice message" onClick={() => open({ type: 'attachment', id, extra: 'voice' })}/>
        <IconButton icon="image" label="Choose a photo or post" onClick={() => open({ type: 'attachment', id, extra: 'photo' })}/>
        <IconButton icon="sticker" label="Stickers and emoji" onClick={() => open({ type: 'attachment', id, extra: 'sticker' })}/>
        <IconButton icon="circlePlus" label="More message options" onClick={() => open({ type: 'messageTools', id })}/>
      </>}
    </form>
  </div>;
}
