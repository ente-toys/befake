'use client';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { AUDIO_NAMES, MAIN_PEOPLE, person, postCopy, type Post, type Story } from '../_lib/world';
import { SCENARIOS } from '../_lib/scenarios';
import { type Draft } from '../_lib/state';
import { draftForType, publishingCopy, templates } from '../_lib/templates';
import { uid, useApp } from './context';
import { Avatar, Icon, IconButton, Sheet } from './ui';

type Editor = 'text' | 'location' | 'people' | 'music' | 'poll';
const formats = ['post', 'reel', 'story'] as const;

function FormatSelector({ value, onChange }: { value: Draft['type']; onChange: (type: Draft['type']) => void }) {
  const index = formats.indexOf(value), [drag, setDrag] = useState(0);
  const gesture = useRef<{ pointer: number; x: number; moved: boolean } | null>(null), suppressClick = useRef(0);
  const reset = () => { gesture.current = null; setDrag(0); };
  useEffect(() => { window.addEventListener('blur', reset); return () => window.removeEventListener('blur', reset); }, []);
  return <div className={`create-type-tabs ${drag ? 'dragging' : ''}`} role="tablist" aria-label="Create format" data-horizontal-gesture="format"
    style={{ '--format-offset': `${-62 - index * 88 + drag}px` } as CSSProperties}
    onClickCapture={e => { if (Date.now() < suppressClick.current) { e.preventDefault(); e.stopPropagation(); } }}
    onPointerDown={e => {
      if (!e.isPrimary || e.button !== 0) return;
      suppressClick.current = 0; gesture.current = { pointer: e.pointerId, x: e.clientX, moved: false };
    }}
    onPointerMove={e => {
      const g = gesture.current; if (!g || g.pointer !== e.pointerId) return;
      const delta = e.clientX - g.x;
      if (!g.moved && Math.abs(delta) < 8) return;
      g.moved = true; e.currentTarget.setPointerCapture(e.pointerId);
      setDrag(Math.max(-(2 - index) * 88 - 20, Math.min(index * 88 + 20, delta)));
    }}
    onPointerUp={e => {
      const g = gesture.current; if (!g || g.pointer !== e.pointerId) return;
      const delta = e.clientX - g.x; reset();
      if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
      if (!g.moved) return;
      suppressClick.current = Date.now() + 500;
      const step = Math.abs(delta) >= 28 ? Math.sign(delta) * Math.max(1, Math.round(Math.abs(delta) / 88)) : 0;
      onChange(formats[Math.max(0, Math.min(2, index - step))]);
    }}
    onPointerCancel={reset} onLostPointerCapture={e => { if (e.target === e.currentTarget) reset(); }}>
    {formats.map((type, i) => <button key={type} role="tab" aria-selected={value === type} tabIndex={value === type ? 0 : -1}
      className={value === type ? 'selected' : ''} onClick={() => onChange(type)}
      onKeyDown={e => {
        const next = e.key === 'ArrowRight' ? (i + 1) % 3 : e.key === 'ArrowLeft' ? (i + 2) % 3 : e.key === 'Home' ? 0 : e.key === 'End' ? 2 : -1;
        if (next < 0) return; e.preventDefault(); onChange(formats[next]);
        (e.currentTarget.parentElement?.children[next] as HTMLElement)?.focus({ preventScroll: true });
      }}>{type[0].toUpperCase() + type.slice(1)}</button>)}
  </div>;
}

export function Create() {
  const { state, dispatch, nav, finishComposer, back } = useApp();
  const [draft, setDraft] = useState<Draft>(() => {
    const saved = state.draft, type = (nav.modal?.extra as Draft['type']) || saved?.type || 'post', fresh = draftForType(type);
    if (!saved || saved.type !== type) return fresh;
    // Upgrade untouched catalog presets, while keeping custom drafts and shares.
    const oldPreset = !saved.templateId && !saved.sourceId && SCENARIOS.some(s => s.caption === saved.caption && s.slides.length === saved.slides.length && s.slides.every((text, i) => text === saved.slides[i]));
    if (oldPreset) return { ...saved, ...fresh };
    const index = templates.findIndex(t => t.id === saved.templateId && t.type === type);
    return { ...saved, template: index >= 0 ? index : fresh.template, templateId: index >= 0 ? saved.templateId : fresh.templateId };
  });
  const scroll = useRef<HTMLDivElement>(null);
  const draftsByType = useRef<Partial<Record<Draft['type'], Draft>>>({});
  const [step, setStep] = useState(draft.sourceId ? 1 : 0), [panel, setPanel] = useState<Editor | null>(null), [publishing, setPublishing] = useState(false), [audienceOpen, setAudienceOpen] = useState(false), [query, setQuery] = useState('');
  useLayoutEffect(() => { if (scroll.current) scroll.current.scrollTop = 0; }, [step, panel, draft.type]);
  useEffect(() => { dispatch({ type: 'draft', draft }); }, [draft, dispatch]);
  const publishingRef = useRef(false);
  const sharingOptionsButton = useRef<HTMLButtonElement>(null), wasAudienceOpen = useRef(false);
  useLayoutEffect(() => { if (wasAudienceOpen.current && !audienceOpen) sharingOptionsButton.current?.focus({ preventScroll: true }); wasAudienceOpen.current = audienceOpen; }, [audienceOpen]);
  const canPublish = !publishing && draft.slides.some(s => s.trim());
  const selectedTemplate = templates.findIndex(t => t.type === draft.type && t.slides.length === draft.slides.length && t.slides.every((text, i) => text === draft.slides[i].trim()));
  const update = (change: Partial<Draft>) => setDraft(value => ({ ...value, ...change }));
  const choose = (index: number) => update({ ...draftForType(draft.type, index), sourceId: undefined });
  const changeType = (type: Draft['type']) => { if (type === draft.type) return; draftsByType.current[draft.type] = draft; if (scroll.current) scroll.current.scrollTop = 0; setDraft(draftsByType.current[type] ?? draftForType(type)); };
  const publish = (closeFriends = draft.closeFriends) => {
    if (publishingRef.current || !draft.slides.some(s => s.trim())) return;
    publishingRef.current = true;
    (document.activeElement as HTMLElement)?.blur();
    setPublishing(true);
    const template = templates[draft.template], id = uid(draft.type), slides = draft.slides.map(s => s.trim()).filter(Boolean);
    if (draft.type === 'story') {
      const story: Story = { id, author: 0, slides, createdAt: Date.now(), closeFriends, postId: draft.sourceId, poll: draft.poll ? { question: draft.poll.question.trim() || 'what do you think?', options: [draft.poll.options[0].trim() || 'yes', draft.poll.options[1].trim() || 'no'] } : undefined };
      dispatch({ type: 'queuePublication', story, at: Date.now() });
    } else {
      const p: Post = postCopy({ ...template, ...publishingCopy(template, slides), id, author: 0, personal: true, createdAt: Date.now(), type: draft.type, mediaType: draft.type, variants: [], slides, caption: draft.caption, topic: template.topic, duration: (draft.duration ?? 12) * 1000, variant: 0, audio: draft.audio ?? 'original audio', audioAuthor: draft.audioAuthor, location: draft.location ?? 'Chicago, Illinois', tagged: draft.tags });
      dispatch({ type: 'queuePublication', post: p, at: Date.now() });
    }
    finishComposer();
  };
  const openPanel = (name: Editor) => { setQuery(''); setPanel(name); };
  const title = panel ? { text: 'Edit text', location: 'Add location', people: 'Tag people', music: 'Add music', poll: 'Poll' }[panel] : `New ${draft.type}`;
  return <><div className="composer-layer" ref={node => { if (node) node.inert = audienceOpen; }}><Sheet title={title} identity="composer" full hideTitle><div className={`create-flow ${step === 1 && draft.type === 'story' && !panel ? 'story-editor-mode' : ''}`}>
    <header className="create-toolbar"><IconButton icon={step || panel ? 'back' : 'close'} label={panel ? 'Back to editor' : step ? 'Back to gallery' : 'Close composer'} onClick={() => panel ? setPanel(null) : step ? setStep(0) : back()}/><h2>{title}</h2><button className="text-button" aria-label={panel ? 'Done' : step ? `Share ${draft.type}` : 'Next'} disabled={!canPublish} onClick={() => panel ? setPanel(null) : step ? publish() : setStep(1)}>{panel ? 'Done' : step ? 'Feed Zuck' : 'Next'}</button></header>
    <div ref={scroll} className={`create-scroll ${step === 1 && draft.type === 'story' && !panel ? 'story-editor-scroll' : ''}`}>
      {panel === 'text' ? <div className="edit-slides">{draft.slides.map((slide, i) => <div className="edit-slide" key={i}><span>{i + 1}</span><textarea aria-label={`Edit slide ${i + 1}`} maxLength={280} value={slide} onChange={e => update({ slides: draft.slides.map((value, j) => j === i ? e.target.value : value) })}/><div>{i > 0 && <button aria-label={`Move slide ${i + 1} earlier`} onClick={() => { const slides = [...draft.slides]; [slides[i], slides[i - 1]] = [slides[i - 1], slides[i]]; update({ slides }); }}><Icon name="back" size={16}/></button>}{draft.slides.length > 1 && <button aria-label={`Remove slide ${i + 1}`} onClick={() => update({ slides: draft.slides.filter((_, j) => j !== i) })}><Icon name="close" size={16}/></button>}</div></div>)}{draft.slides.length < 8 && <button className="text-button" onClick={() => update({ slides: [...draft.slides, 'one more, for context'] })}>Add a slide</button>}</div>
      : panel === 'location' ? <><div className="sheet-search search-input"><Icon name="search" size={18}/><input aria-label="Search locations" placeholder="Search" value={query} onChange={e => setQuery(e.target.value)}/></div>{[...new Set([query, 'Chicago, Illinois', 'New York, New York', 'At home', 'The same coffee place', 'Somewhere we keep sending each other'])].filter(Boolean).filter(value => !query || value.toLowerCase().includes(query.toLowerCase())).map(value => <button className="person-row" key={value} onClick={() => { update({ location: value }); setPanel(null); }}><Icon name="pin"/><strong>{value}</strong></button>)}</>
      : panel === 'people' ? <><div className="sheet-search search-input"><Icon name="search" size={18}/><input aria-label="Search people to tag" placeholder="Search" value={query} onChange={e => setQuery(e.target.value)}/></div>{MAIN_PEOPLE.filter(p => p.id > 0 && `${p.name} ${p.username}`.toLowerCase().includes(query.toLowerCase())).map(p => <button className="person-row" key={p.id} onClick={() => update({ tags: draft.tags?.includes(p.id) ? draft.tags.filter(id => id !== p.id) : [...draft.tags ?? [], p.id] })}><Avatar id={p.id} size={44}/><span><strong>{p.username}</strong><small>{p.name}</small></span><span className={`checkbox ${draft.tags?.includes(p.id) ? 'checked' : ''}`}>{draft.tags?.includes(p.id) && <Icon name="check" size={15}/>}</span></button>)}</>
      : panel === 'music' ? <div className="music-picker">{AUDIO_NAMES.map(name => <button className="person-row" key={name} onClick={() => { update({ audio: name, audioAuthor: undefined }); setPanel(null); }}><span className="music-art"><Icon name="music"/></span><span><strong>{name}</strong><small>BeFake audio</small></span>{draft.audio === name && <Icon name="check" size={18}/>}</button>)}</div>
      : panel === 'poll' ? <div className="poll-editor"><label>Question<input aria-label="Poll question" value={draft.poll?.question ?? ''} placeholder="Ask a question…" onChange={e => update({ poll: { question: e.target.value, options: draft.poll?.options ?? ['yes', 'no'] } })} maxLength={80}/></label>{[0, 1].map(i => <label key={i}>Option {i + 1}<input aria-label={`Poll option ${i + 1}`} value={draft.poll?.options[i] ?? ['yes', 'no'][i]} onChange={e => { const options: [string, string] = [...draft.poll?.options ?? ['yes', 'no']]; options[i] = e.target.value; update({ poll: { question: draft.poll?.question ?? 'what do you think?', options } }); }} maxLength={30}/></label>)}{draft.poll && <button className="text-button" onClick={() => { update({ poll: undefined }); setPanel(null); }}>Remove poll</button>}</div>
      : step === 0 ? <><div className={`create-preview ${draft.type === 'post' ? '' : 'portrait'}`}><p>{draft.slides[0]}</p>{draft.slides.length > 1 && <span className="slide-count">1/{draft.slides.length}</span>}</div><div className="gallery-heading"><strong>Recents <Icon name="down" size={14}/></strong><span>Choose a moment</span></div><div className="template-grid">{templates.map((t, i) => t.type === draft.type && <button key={t.id} className={selectedTemplate === i ? 'selected' : ''} aria-label={`Choose ${t.name}`} aria-pressed={selectedTemplate === i} onClick={() => choose(i)}><span>{t.slides[0]}</span><strong>{t.name}</strong>{selectedTemplate === i && <i><Icon name="check" size={10}/></i>}</button>)}</div></>
      : draft.type === 'story' ? <div className="story-editor"><div className="story-editor-tools"><button aria-label="Edit story text" onClick={() => openPanel('text')}><Icon name="text" size={26}/></button><button aria-label="Add or edit poll" onClick={() => openPanel('poll')}><Icon name="sticker" size={25}/></button></div><button className="story-editor-content" onClick={() => openPanel('text')}>{draft.slides[0]}</button>{draft.poll && <button className="story-poll editor-poll" onClick={() => openPanel('poll')}><strong>{draft.poll.question}</strong><span>{draft.poll.options.join('  /  ')}</span></button>}</div>
      : <><div className="caption-editor"><Avatar id={0} size={36}/><textarea aria-label="Write a caption" placeholder="Write a caption…" maxLength={2200} value={draft.caption} onChange={e => update({ caption: e.target.value })}/><button className="caption-thumb" aria-label="Edit post text" onClick={() => openPanel('text')}>{draft.slides[0]}</button></div><button className="composer-option" onClick={() => openPanel('music')}><Icon name="music"/><span>Add music<small>{draft.audio}</small></span><Icon name="down" size={18}/></button><button className="composer-option" onClick={() => openPanel('people')}><Icon name="tagged"/><span>Tag people<small>{draft.tags?.map(id => person(id).username).join(', ')}</small></span><Icon name="down" size={18}/></button><button className="composer-option" onClick={() => openPanel('location')}><Icon name="pin"/><span>Add location<small>{draft.location}</small></span><Icon name="down" size={18}/></button><button className="composer-option" onClick={() => openPanel('text')}><Icon name="text"/><span>Edit text<small>{draft.slides.length} {draft.slides.length === 1 ? 'slide' : 'slides'}</small></span><Icon name="down" size={18}/></button>{draft.type === 'reel' && <label className="duration-control">Duration<span>{draft.duration ?? 12}s</span><input aria-label="Reel duration" type="range" min={8} max={30} value={draft.duration ?? 12} onChange={e => update({ duration: Number(e.target.value) })}/></label>}<button className="button primary publish-button" aria-label={`Share ${draft.type}`} disabled={!canPublish} onClick={() => publish()}>Give Zuck an update</button></>}
    </div>
    {!panel && step === 0 && <FormatSelector value={draft.type} onChange={changeType}/>}
    {!panel && step === 1 && draft.type === 'story' && <footer className="story-publish-footer"><button className="story-publish-audience" aria-label="Share to your story" disabled={!canPublish} onClick={() => publish(false)}><Avatar id={0} size={26} singleInitial/><span>Your story</span></button><button className="story-publish-audience" aria-label="Share to close friends" disabled={!canPublish} onClick={() => publish(true)}><span className="story-close-friends-icon"><Icon name="star" size={18} filled/></span><span>Close friends</span></button><button className="story-publish-next" ref={sharingOptionsButton} aria-label="Story sharing options" disabled={!canPublish} onClick={() => setAudienceOpen(true)}><Icon name="right" size={24}/></button></footer>}
  </div></Sheet></div>{audienceOpen && <Sheet title="Share story" identity="story-audience" className="story-share-options" onClose={() => setAudienceOpen(false)}><fieldset className="story-audience" aria-label="Story audience"><label><Avatar id={0} size={40} singleInitial/><span>Your story</span><input type="radio" name="story-audience" aria-label="Your story" checked={!draft.closeFriends} onChange={() => update({ closeFriends: false })}/></label><label><span className="story-close-friends-icon"><Icon name="star" size={24} filled/></span><span>Close friends</span><input type="radio" name="story-audience" aria-label="Close friends" checked={!!draft.closeFriends} onChange={() => update({ closeFriends: true })}/></label></fieldset><div className="sheet-bottom"><button className="button primary publish-button" aria-label="Share story" disabled={!canPublish} onClick={() => publish()}>Give Zuck an update</button></div></Sheet>}</>;
}
