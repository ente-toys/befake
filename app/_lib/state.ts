import { COLLECTIONS, initialStorySeen, post, story, type Comment, type Post, type Story } from './world';
import { replyActor, scriptedReply } from './conversations';

export type Highlight = Story & { name: string; sourceIds: string[] };
export type Message = { id: string; from: number; text?: string; postId?: string; profileId?: number; storyId?: string; storyText?: string; storyReply?: boolean; storySlide?: number; noteText?: string; reaction?: string; replyTo?: string; at: number; seen?: boolean; attachment?: { kind: 'photo' | 'voice' | 'sticker'; text: string }; call?: 'audio' | 'video'; callResult?: 'Cancelled' | 'No answer'; edited?: boolean };
export type Notice = { id: string; actor: number; text: string; postId?: string; commentId?: string; storyId?: string; threadId?: string; at: number; read?: boolean };
export type Draft = { type: 'post' | 'reel' | 'story'; template: number; templateId?: string; caption: string; slides: string[]; closeFriends: boolean; sourceId?: string; audio?: string; audioAuthor?: number; location?: string; tags?: number[]; duration?: number; poll?: { question: string; options: [string, string] } };
export type Pending = { id: string; due: number; kind: 'message' | 'read' | 'comment' | 'view'; thread?: string; message?: Message; sourceId?: string; postId?: string; comment?: Comment; storyId?: string; actor: number };
export type Publication = { id: string; post?: Post; story?: Story; startedAt: number; readyAt: number; completedAt?: number };
export type WorldState = {
  liked: Record<string, boolean>; saved: Record<string, string[]>; reposted: Record<string, string>;
  following: Record<string, boolean>; followers: Record<string, boolean>; hidden: Record<string, boolean>; comments: Record<string, Comment[]>;
  commentLikes: Record<string, boolean>; messages: Record<string, Message[]>; readThreads: Record<string, number>;
  notices: Notice[]; posts: Post[]; stories: Story[]; highlights: Highlight[]; storyLikes: Record<string, boolean>; storySeen: Record<string, boolean>;
  storyVotes: Record<string, number>; storyViewers: Record<string, number[]>; collections: string[]; draft: Draft | null;
  threadFolders: Record<string, 'primary' | 'general'>;
  publications: Publication[];
  profile: { name: string; bio: string; banner?: string }; pending: Pending[]; searches: string[]; note: string;
};
const ago = (h: number) => Date.now() - h * 3600000;
export function initialState(): WorldState {
  return {
    liked: {}, saved: { 'p-2': ['when i start cooking'], 'p-3': ['trips with no dates'], 'p-4': ['for a bad day'], 'p-0': ['outfits i own none of'] }, reposted: {}, following: {}, followers: { 6: true }, hidden: {}, comments: {}, commentLikes: {},
    messages: {
      '2': [{ id: 'j1', from: 0, text: 'what time saturday', at: ago(25) }, { id: 'j2', from: 2, postId: 'p-3', at: ago(20) }, { id: 'j3', from: 2, postId: 'p-1', at: ago(18) }, { id: 'j4', from: 0, text: 'jules', at: ago(17), seen: true }, { id: 'j5', from: 2, text: 'wait look at this', postId: 'p-4', at: ago(.3) }],
      '3': [{ id: 's1', from: 3, text: 'this made me think of you', postId: 'p-4', at: ago(2) }, { id: 's2', from: 0, text: 'his little face', at: ago(1.9), seen: true }, { id: 's3', from: 3, text: 'right', at: ago(1.8) }],
      '1': [{ id: 'm1', from: 0, text: 'can you send me the photos', at: ago(72), seen: true }, { id: 'm2', from: 1, text: 'i did. on tuesday', at: ago(71) }, { id: 'm3', from: 1, text: 'posted them btw', postId: 'p-0', at: ago(2.5) }],
      '6': [{ id: 'c1', from: 0, text: 'can you send me that song from the car?', at: ago(48), seen: true }],
      'weekend': [{ id: 'w1', from: 2, text: 'we should all do something', at: ago(28) }, { id: 'w2', from: 1, text: 'yes please', at: ago(27) }, { id: 'w3', from: 3, text: 'when', at: ago(27) }],
    }, readThreads: { '3': Date.now(), '6': Date.now(), weekend: Date.now() },
    notices: [ { id: 'n1', actor: 1, text: 'liked your photo.', postId: 'u-0-0', at: ago(.5) }, { id: 'n2', actor: 3, text: 'sent you a reel.', threadId: '3', at: ago(2) }, { id: 'n3', actor: 1, text: 'tagged you in a post.', postId: 'p-0', at: ago(3) }, { id: 'n4', actor: 6, text: 'started following you.', at: ago(20), read: true } ],
    posts: [], highlights: [], stories: [{ ...story(0), createdAt: Date.now() - 3600000 }], storyLikes: {}, storySeen: { ...initialStorySeen(), 's-0': true }, storyVotes: {}, storyViewers: { 's-0': Array.from({ length: 42 }, (_, i) => i + 10) }, collections: COLLECTIONS.slice(1), draft: null,
    threadFolders: { weekend: 'general' }, publications: [], profile: { name: 'Avery', bio: '23 / chicago\nmostly here to send things to jules' }, pending: [], searches: [], note: '',
  };
}
export type Action =
  | { type: 'like' | 'commentLike' | 'storyLike' | 'storySeen' | 'hide'; id: string; value?: boolean }
  | { type: 'save'; id: string; collection?: string; value?: boolean }
  | { type: 'collection'; name: string }
  | { type: 'repost'; id: string; note?: string }
  | { type: 'removeFollower'; id: number }
  | { type: 'follow'; id: number; value: boolean }
  | { type: 'comment'; postId: string; comment: Comment }
  | { type: 'deleteComment'; postId: string; id: string }
  | { type: 'send'; thread: string; message: Message; reply?: string }
  | { type: 'editMessage'; thread: string; id: string; text: string }
  | { type: 'react'; thread: string; id: string; reaction?: string }
  | { type: 'unsend'; thread: string; id: string }
  | { type: 'readThread'; thread: string }
  | { type: 'threadFolder'; thread: string; folder: 'primary' | 'general' }
  | { type: 'banner'; text: string }
  | { type: 'readNotices' }
  | { type: 'highlight'; highlight: Highlight }
  | { type: 'removeHighlight'; id: string }
  | { type: 'queuePublication'; post?: Post; story?: Story; at: number }
  | { type: 'publish'; post?: Post; story?: Story; at?: number; keepDraft?: boolean }
  | { type: 'deletePost'; id: string }
  | { type: 'draft'; draft: Draft | null }
  | { type: 'vote'; id: string; vote: number }
  | { type: 'profile'; name: string; bio: string }
  | { type: 'search'; query: string }
  | { type: 'note'; text: string }
  | { type: 'tick'; now: number };

function receipt(s: WorldState, thread: string, message: Message, reply?: string): Pending[] {
  if (message.from !== 0 || message.call || thread === '0') return [];
  const actor = replyActor(s, thread, message);
  const response = reply ?? scriptedReply(s, thread, message);
  const lastReply = s.messages[thread]?.filter(m => m.from !== 0).at(-1)?.text;
  const shared = message.postId ? post(message.postId, s.posts) : undefined;
  const repeatedShare = shared && (s.messages[thread] ?? []).some(previous => {
    if (previous.from !== 0 || !previous.postId) return false;
    const earlier = post(previous.postId, s.posts);
    const same = earlier?.id === shared.id || shared.scenarioId && earlier?.scenarioId === shared.scenarioId;
    return same && s.messages[thread].some(m => m.id === `reply-${previous.id}` && m.text === response);
  });
  const text = response === lastReply || repeatedShare ? undefined : response;
  const due = Date.now() + 3500;
  return [{ id: `reply-${message.id}`, sourceId: message.id, due, kind: text ? 'message' : 'read', thread, actor,
    message: text ? { id: `reply-${message.id}`, from: actor, text, at: due } : undefined }];
}

export function reducer(s: WorldState, a: Action): WorldState {
  if (a.type === 'like' || a.type === 'commentLike' || a.type === 'storyLike' || a.type === 'storySeen' || a.type === 'hide') {
    const field = ({ like: 'liked', commentLike: 'commentLikes', storyLike: 'storyLikes', storySeen: 'storySeen', hide: 'hidden' } as const)[a.type];
    return { ...s, [field]: { ...s[field], [a.id]: a.value ?? !s[field][a.id] } };
  }
  if (a.type === 'save') {
    const next = { ...s.saved };
    if (!a.collection) { if (next[a.id]) delete next[a.id]; else next[a.id] = ['things to try']; }
    else { const old = next[a.id] ?? []; const keep = a.value ?? !old.includes(a.collection); next[a.id] = keep ? [...new Set([...old, a.collection])] : old.filter(c => c !== a.collection); if (!next[a.id].length) delete next[a.id]; }
    return { ...s, saved: next, collections: [...new Set([...s.collections, ...Object.values(next).flat()])] };
  }
  if (a.type === 'collection' && ['all posts', 'liked posts'].includes(a.name.trim().toLowerCase())) return s;
  if (a.type === 'collection') return { ...s, collections: [...new Set([...s.collections, a.name.trim().slice(0, 40)])].filter(Boolean) };
  if (a.type === 'repost') { const next = { ...s.reposted }; if (a.note === undefined && next[a.id] !== undefined) delete next[a.id]; else next[a.id] = a.note ?? ''; return { ...s, reposted: next }; }
  if (a.type === 'removeFollower') return { ...s, followers: { ...s.followers, [a.id]: false } };
  if (a.type === 'follow') return { ...s, following: { ...s.following, [a.id]: a.value } };
  if (a.type === 'comment') return { ...s, comments: { ...s.comments, [a.postId]: [...(s.comments[a.postId] ?? []), a.comment] } };
  if (a.type === 'deleteComment') return { ...s, comments: { ...s.comments, [a.postId]: (s.comments[a.postId] ?? []).filter(c => c.id !== a.id && c.replyTo !== a.id) } };
  if (a.type === 'send') {
    const messages = { ...s.messages, [a.thread]: [...(s.messages[a.thread] ?? []), a.message] };
    // A second outgoing message supersedes an unsent canned response. Keep the
    // earlier read receipt without answering the previous half of a sentence.
    const pending = [...s.pending.map(e => a.message.from === 0 && !a.message.call && e.thread === a.thread && e.kind === 'message' ? { ...e, kind: 'read' as const, message: undefined } : e), ...receipt(s, a.thread, a.message, a.reply)];
    return { ...s, messages, pending, readThreads: { ...s.readThreads, [a.thread]: Date.now() } };
  }
  if (a.type === 'react' || a.type === 'unsend') return { ...s, pending: a.type === 'unsend' ? s.pending.filter(e => e.id !== `reply-${a.id}`) : s.pending, messages: { ...s.messages, [a.thread]: a.type === 'unsend' ? (s.messages[a.thread] ?? []).filter(m => m.id !== a.id) : (s.messages[a.thread] ?? []).map(m => m.id === a.id ? { ...m, reaction: a.reaction === m.reaction ? undefined : a.reaction } : m) } };
  if (a.type === 'editMessage') {
    const original = s.messages[a.thread]?.find(m => m.id === a.id && m.from === 0);
    if (!original || !a.text.trim()) return s;
    const edited = { ...original, text: a.text.trim(), edited: true };
    const latestOutgoing = s.messages[a.thread].filter(m => m.from === 0 && !m.call).at(-1);
    const pending = s.pending.some(e => e.id === `reply-${a.id}`) && latestOutgoing?.id === a.id ? [...s.pending.filter(e => e.id !== `reply-${a.id}`), ...receipt(s, a.thread, edited)] : s.pending;
    return { ...s, pending, messages: { ...s.messages, [a.thread]: s.messages[a.thread].map(m => m.id === a.id ? edited : m) } };
  }
  if (a.type === 'threadFolder') return { ...s, threadFolders: { ...s.threadFolders, [a.thread]: a.folder } };
  if (a.type === 'banner') return { ...s, profile: { ...s.profile, banner: a.text.trim().slice(0, 40) } };
  if (a.type === 'readThread') return { ...s, readThreads: { ...s.readThreads, [a.thread]: Date.now() } };
  if (a.type === 'readNotices') return { ...s, notices: s.notices.map(n => ({ ...n, read: true })) };
  if (a.type === 'highlight') return { ...s, highlights: s.highlights.some(h => h.id === a.highlight.id) ? s.highlights.map(h => h.id === a.highlight.id ? a.highlight : h) : [...s.highlights, a.highlight], storyViewers: { ...s.storyViewers, [a.highlight.id]: [...new Set(a.highlight.sourceIds.flatMap(id => s.storyViewers[id] ?? []))] } };
  if (a.type === 'removeHighlight') return { ...s, highlights: s.highlights.filter(h => h.id !== a.id) };
  if (a.type === 'queuePublication') {
    const item = a.post ?? a.story;
    if (!item || !item.slides.some(text => text.trim()) || s.publications.some(p => p.id === item.id) || s.posts.some(p => p.id === item.id) || s.stories.some(story => story.id === item.id)) return s;
    return { ...s, draft: null, publications: [...s.publications, { id: item.id, post: a.post, story: a.story, startedAt: a.at, readyAt: a.at + 1600 }] };
  }
  if (a.type === 'publish') {
    const item = a.post ?? a.story; if (!item) return s;
    if (s.posts.some(p => p.id === item.id) || s.stories.some(story => story.id === item.id)) return s;
    const at = a.at ?? Date.now();
    const comments = a.post ? ['love this', 'nice one', 'glad you posted'].map((text, i) => ({ id: `${item.id}-reaction-${i}`, due: at + [5000, 13000, 24000][i], kind: 'comment' as const, actor: [1, 2, 3][i], postId: item.id, comment: { id: `${item.id}-comment-${i}`, author: [1, 2, 3][i], text: a.post?.comments[i] ?? text, likes: 0, createdAt: at + [5000, 13000, 24000][i] } })) : Array.from({ length: 8 }, (_, i) => ({ id: `${item.id}-view-${i}`, due: at + 2500 + i * 4500, kind: 'view' as const, actor: i + 10, storyId: item.id }));
    return { ...s, posts: a.post ? [a.post, ...s.posts] : s.posts, stories: a.story ? [...s.stories, a.story] : s.stories, draft: a.keepDraft ? s.draft : null, pending: [...s.pending, ...comments] };
  }
  if (a.type === 'deletePost') {
    const liked = { ...s.liked }, saved = { ...s.saved }, reposted = { ...s.reposted }, comments = { ...s.comments };
    delete liked[a.id]; delete saved[a.id]; delete reposted[a.id]; delete comments[a.id];
    return { ...s, liked, saved, reposted, comments, posts: s.posts.filter(p => p.id !== a.id), stories: s.stories.filter(p => p.id !== a.id), pending: s.pending.filter(p => p.postId !== a.id && p.storyId !== a.id), notices: s.notices.filter(n => n.postId !== a.id && n.storyId !== a.id) };
  }
  if (a.type === 'draft') return { ...s, draft: a.draft };
  if (a.type === 'vote') return { ...s, storyVotes: { ...s.storyVotes, [a.id]: a.vote } };
  if (a.type === 'profile') return { ...s, profile: { ...s.profile, name: a.name.trim().slice(0, 40) || 'Avery', bio: a.bio.slice(0, 150) } };
  if (a.type === 'search') return { ...s, searches: a.query ? [a.query, ...s.searches.filter(q => q !== a.query)].slice(0, 12) : [] };
  if (a.type === 'note') return { ...s, note: a.text.slice(0, 60) };
  if (a.type === 'tick') {
    // Complete uploads before delivering their reactions. Neither stage depends
    // on Home being mounted, and repeated ticks cannot publish an item twice.
    let publishing = s;
    for (const upload of s.publications) {
      if (upload.completedAt !== undefined || upload.readyAt > a.now) continue;
      publishing = reducer(publishing, { type: 'publish', post: upload.post ? { ...upload.post, createdAt: a.now } : undefined, story: upload.story ? { ...upload.story, createdAt: a.now } : undefined, at: a.now, keepDraft: true });
      publishing = { ...publishing, publications: publishing.publications.map(p => p.id === upload.id ? { ...p, completedAt: a.now } : p) };
    }
    const remaining = publishing.publications.filter(p => p.completedAt === undefined || p.completedAt + 900 > a.now);
    if (remaining.length !== publishing.publications.length) publishing = { ...publishing, publications: remaining };
    if (publishing !== s) return reducer(publishing, a);
    const due = s.pending.filter(p => p.due <= a.now); if (!due.length) return s;
    let next = { ...s, pending: s.pending.filter(p => p.due > a.now), comments: { ...s.comments }, messages: { ...s.messages }, storyViewers: { ...s.storyViewers }, notices: [...s.notices] };
    for (const e of due) {
      if ((e.kind === 'message' || e.kind === 'read') && e.thread) {
        const messages = next.messages[e.thread] ?? [];
        const sourceId = e.sourceId ?? e.id.replace(/^reply-/, '');
        if (!messages.some(m => m.id === sourceId)) continue;
        next.messages[e.thread] = messages.map(m => m.id === sourceId ? { ...m, seen: true } : m);
        if (e.kind === 'message' && e.message) next.messages[e.thread].push(e.message);
      }
      if (e.kind === 'comment' && e.postId && e.comment && post(e.postId, s.posts)) {
        next.comments[e.postId] = [...(next.comments[e.postId] ?? []), e.comment];
        next.notices.unshift({ id: e.id, actor: e.actor, text: `commented: ${e.comment.text}`, postId: e.postId, commentId: e.comment.id, at: e.due });
      }
      if (e.kind === 'view' && e.storyId) next.storyViewers[e.storyId] = [...new Set([...(next.storyViewers[e.storyId] ?? []), e.actor])];
    }
    next.notices = next.notices.slice(0, 250); return next;
  }
  return s;
}
