'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { person, post } from '../_lib/world';
import { DM_PHOTOS, DM_VOICES } from '../_lib/conversations';
import { uid, useApp } from './context';
import { Avatar, Icon, IconButton, Sheet, useDialogFocus } from './ui';
import { useSound } from './reels';

export function AttachmentPicker() {
  const { nav, dispatch, back, go } = useApp();
  const kind = nav.modal?.extra === 'voice' ? 'voice' : nav.modal?.extra === 'sticker' ? 'sticker' : 'photo';
  const [selected, setSelected] = useState(0);
  const voices = DM_VOICES.map(voice => voice.text);
  const send = (text: string) => { dispatch({ type: 'send', thread: nav.modal?.id ?? '2', message: { id: uid('attachment'), from: 0, attachment: { kind, text }, at: Date.now() } }); back(); };
  return <Sheet title={kind === 'voice' ? 'Voice message' : kind === 'sticker' ? 'Stickers' : 'Recents'} tall={kind === 'photo'}>
    {kind === 'photo' ? <><div className="attachment-gallery template-grid">{DM_PHOTOS.map((t, i) => <button key={t.name} className={i === selected ? 'selected' : ''} onClick={() => setSelected(i)}><span>{t.text}</span><strong>{t.name}</strong></button>)}</div><div className="sheet-bottom split"><button className="text-button" onClick={() => go({ ...nav, modal: { type: 'attachPost', extra: nav.modal?.id } }, true)}>Posts and reels</button><button className="button primary" onClick={() => send(DM_PHOTOS[selected].text)}>Send</button></div></>
      : kind === 'sticker' ? <div className="sticker-picker">{['❤️', '😂', '😭', '👀', '🫶', '👍', '💀', '✨', '🔥', '🥹', '🫠', '🙃'].map(emoji => <button key={emoji} aria-label={`Send ${emoji}`} onClick={() => send(emoji)}>{emoji}</button>)}</div>
      : <><div className="voice-choices">{voices.map((text, i) => <button className={selected === i ? 'selected' : ''} key={text} onClick={() => setSelected(i)}><Icon name="mic" size={22}/><span>{text}</span>{selected === i && <Icon name="check" size={19}/>}</button>)}</div><div className="sheet-bottom"><button className="button primary full" onClick={() => send(voices[selected])}>Send voice message</button></div></>}
  </Sheet>;
}

export function VoiceBubble({ text }: { text: string }) {
  const sound = useSound(3), [progress, setProgress] = useState(0);
  useEffect(() => { if (!sound.on) return; const initial = progress >= 1 ? 0 : progress; const started = Date.now(); const timer = setInterval(() => { const next = initial + (Date.now() - started) / 6000; setProgress(Math.min(1, next)); if (next >= 1) sound.mute(); }, 100); return () => clearInterval(timer); }, [sound.on]);
  return <div className="voice-message"><button className="voice-play" aria-label={sound.on ? 'Pause voice message' : 'Play voice message'} onClick={sound.toggle}><Icon name={sound.on ? 'pause' : 'play'} size={21}/><span className="waveform">{Array.from({ length: 28 }, (_, i) => <i key={i} className={i / 28 <= progress ? 'played' : ''} style={{ height: 7 + (i * 13 % 25) }}/>)}</span><small>{sound.on ? `0:0${Math.floor(progress * 6)}` : '0:06'}</small></button><p>{text}</p></div>;
}

export function CallScreen() {
  const { nav, back, dispatch } = useApp(); const thread = nav.modal?.id ?? '2', who = thread === 'weekend' ? 2 : Number(thread), video = nav.modal?.extra === 'video';
  const [muted, setMuted] = useState(false), [camera, setCamera] = useState(video), [speaker, setSpeaker] = useState(false), [unanswered, setUnanswered] = useState(false);
  const ended = useRef(false);
  useEffect(() => { const timer = setTimeout(() => setUnanswered(true), 8000); return () => clearTimeout(timer); }, []);
  const end = () => { if (!ended.current) { ended.current = true; dispatch({ type: 'send', thread, message: { id: uid('call'), from: 0, call: video ? 'video' : 'audio', callResult: unanswered ? 'No answer' : 'Cancelled', at: Date.now() } }); } back(); };
  return <Sheet title={`${video ? 'Video' : 'Audio'} call`} full hideTitle className="call-sheet"><div className="call-top"><IconButton icon="down" label="Close call" onClick={end}/><span>BeFake {video ? 'video' : 'audio'}</span></div><div className="call-person"><Avatar id={who} size={106}/><h2>{thread === 'weekend' ? 'saturday maybe' : person(who).name}</h2><p>{unanswered ? 'No answer' : 'Calling…'}</p></div>{camera && <div className="call-camera-preview"><Icon name="video" size={26}/><small>Camera preview</small></div>}<div className="call-controls"><button aria-label={speaker ? 'Turn speaker off' : 'Turn speaker on'} aria-pressed={speaker} onClick={() => setSpeaker(v => !v)}><Icon name="volume"/><span>Speaker</span></button><button aria-label={camera ? 'Turn camera off' : 'Turn camera on'} aria-pressed={camera} onClick={() => setCamera(v => !v)}><Icon name="video"/><span>Camera</span></button><button aria-label={muted ? 'Unmute microphone' : 'Mute microphone'} aria-pressed={muted} onClick={() => setMuted(v => !v)}><Icon name={muted ? 'muted' : 'mic'}/><span>Mute</span></button><button className="end-call" aria-label="End call" onClick={end}><Icon name="phone"/><span>End</span></button></div></Sheet>;
}


export function MessageMenu() {
  const { nav, state, dispatch, back, go, open, toast } = useApp();
  const id = nav.modal?.id ?? '', thread = nav.modal?.extra ?? '';
  const message = state.messages[thread]?.find(value => value.id === id);
  const root = useRef<HTMLDivElement>(null), [position, setPosition] = useState({ left: 12, top: 12 });
  useDialogFocus(root, id);
  useLayoutEffect(() => {
    const menu = root.current, layer = menu?.parentElement; if (!menu || !layer) return;
    const place = () => {
      const frame = layer.getBoundingClientRect(), box = menu.getBoundingClientRect();
      const bubble = document.getElementById(`message-${id}`)?.getBoundingClientRect();
      const left = Math.max(12, Math.min(frame.width - box.width - 12, bubble ? (message?.from === 0 ? bubble.right - box.width : bubble.left) - frame.left : 12));
      const top = Math.max(12, Math.min(frame.height - box.height - 12, (bubble?.top ?? frame.top + 80) - frame.top - 56));
      setPosition(previous => previous.left === left && previous.top === top ? previous : { left, top });
    };
    place(); const observer = new ResizeObserver(place); observer.observe(layer); observer.observe(menu);
    return () => observer.disconnect();
  }, [id, message?.from]);
  const linked = message?.postId ? post(message.postId, state.posts) : undefined;
  const preview = message?.text || message?.attachment?.text || message?.storyText || linked?.slides[0] || (message?.profileId !== undefined ? `@${person(message.profileId).username}` : message?.call ? `${message.call === 'video' ? 'Video' : 'Audio'} call` : 'Message unavailable');
  const action = (label: string, icon: string, onClick: () => void, danger = false) => <button className={danger ? 'danger' : ''} onClick={onClick}><Icon name={icon} size={21}/><span>{label}</span></button>;
  return <div className="message-menu-layer"><button className="message-menu-backdrop" tabIndex={-1} aria-label="Close Message" onClick={back}/><div className="message-context" ref={root} style={position} role="dialog" aria-label="Message" aria-modal="true" tabIndex={-1}>
    <div className="message-context-reactions">{['❤️', '😀', '😮', '😢', '😡', '👍'].map(reaction => <button key={reaction} aria-label={`React ${reaction}`} aria-pressed={message?.reaction === reaction} onClick={() => { dispatch({ type: 'react', thread, id, reaction }); back(); }}>{reaction}</button>)}<IconButton icon="plus" label="More reactions" onClick={() => open({ type: 'messageReactions', id, extra: thread })}/></div>
    <div className={`message-context-preview ${message?.from === 0 ? 'outgoing' : ''}`}>{preview}</div>
    <div className="message-context-actions">{message && <time dateTime={new Date(message.at).toISOString()}>{new Date(message.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</time>}
      {action('Reply', 'back', () => go({ ...nav, source: `reply:${id}`, modal: undefined }, true))}
      {message?.text && action('Copy', 'copy', async () => { try { await navigator.clipboard.writeText(message.text ?? ''); toast('Copied'); } catch { toast('Couldn’t copy this message.'); } back(); })}
      {message?.from === 0 && message.text && Date.now() - message.at < 900000 && action('Edit', 'compose', () => open({ type: 'editMessage', id, extra: thread }))}
      {message?.from === 0 && action('Unsend', 'trash', () => { dispatch({ type: 'unsend', thread, id }); back(); }, true)}
      {action('View profile', 'user', () => go({ page: 'profile', id: String(message?.from ?? 0) }))}
    </div>
  </div></div>;
}

export function MessageReactions() {
  const { nav, state, dispatch, go } = useApp();
  const id = nav.modal?.id ?? '', thread = nav.modal?.extra ?? '';
  const current = state.messages[thread]?.find(message => message.id === id)?.reaction;
  return <Sheet title="Reactions"><div className="message-reaction-picker">{['❤️', '😂', '😭', '👀', '🫶', '👍', '💀', '✨', '🔥', '🥹', '🫠', '🙃', '😀', '😮', '😢', '😡', '😍', '🙏', '👏', '🎉', '🤍', '🤝', '💯', '😴'].map(reaction => <button key={reaction} aria-label={`React ${reaction}`} aria-pressed={reaction === current} onClick={() => { dispatch({ type: 'react', thread, id, reaction }); go({ ...nav, modal: undefined }, true); }}>{reaction}</button>)}</div></Sheet>;
}
