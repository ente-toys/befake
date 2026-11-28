import { ENTE_ID } from './ente';
import { person, post, story, type Post } from './world';
import type { Message, Notice, WorldState } from './state';

export const FRIEND_NOTES: Record<number, string> = { 2: 'dinner saturday?', 3: 'send dogs', 6: 'need new music', 1: 'does anyone have my jacket', 7: 'need a nap' };

// Private photos and short voice transcripts have their own context, separate
// from the publishing picker. Replies describe what was actually sent.
export const DM_PHOTOS = [
  { name: 'Which one?', text: 'two jackets on my bed because i need someone else to decide', reply: 'the one on the left' },
  { name: 'The menu', text: 'the menu outside the place we keep saying we should try', reply: 'send me the address' },
  { name: 'Before posting', text: 'the selfie i am sending you before i post it', reply: 'yes post this one' },
  { name: 'Your charger', text: 'the charger you left plugged in beside my couch', reply: 'THERE it is' },
  { name: 'Found this', text: 'a photo of us from three phones ago', reply: 'please send me every photo from that night' },
  { name: 'Out of stock', text: 'the empty shelf where the thing you asked for should be', reply: 'no worries, thanks for checking' },
];
export const DM_VOICES = [
  { text: "i'm outside. which door is yours?", reply: "front door, i'll come down" },
  { text: 'can you send me the photos from last night?', reply: 'yeah one sec' },
  { text: 'i missed my train. go ahead and order.', reply: "okay, text me when you're close" },
];

export function isStoryReply(message: Message) { return message.storyReply ?? message.id.startsWith('story-reply-'); }
export function messagePreview(message: Message | undefined, posts: Post[] = []): string {
  if (!message) return 'Start a conversation';
  if (message.call) return message.call === 'video' ? 'Video call' : 'Audio call';
  if (message.text) return message.text;
  if (message.attachment) return message.attachment.kind === 'voice' ? 'Voice message' : message.attachment.kind === 'sticker' ? message.attachment.text : 'Photo';
  if (message.profileId !== undefined) return `@${person(message.profileId).username}`;
  if (message.postId) return post(message.postId, posts)?.type === 'reel' ? 'Shared a reel' : 'Shared a post';
  if (message.storyText) return isStoryReply(message) ? 'Replied to a story' : 'Shared a story';
  return 'Message';
}

const normalize = (text = '') => text.toLowerCase().replace(/[’‘]/g, "'").trim().replace(/[.!?]+$/g, '');
export function replyActor(s: WorldState, thread: string, message: Message) {
  const quoted = message.replyTo ? s.messages[thread]?.find(m => m.id === message.replyTo) : undefined;
  return thread === 'weekend' ? quoted && [1, 2, 3].includes(quoted.from) ? quoted.from : 2 : Number(thread);
}
export function scriptedReply(s: WorldState, thread: string, message: Message): string | undefined {
  if (message.from !== 0 || message.call || thread === '0' || thread === String(ENTE_ID)) return;
  const text = normalize(message.text);
  const quoted = message.replyTo ? s.messages[thread]?.find(m => m.id === message.replyTo) : undefined;
  const context = message.storyText ?? quoted?.storyText;
  const author = replyActor(s, thread, message);
  const ownStory = context && story(author).slides.includes(context);

  // Match the message and the particular story, not just a word found anywhere
  // in a sentence. Unknown messages can be read without inventing an answer.
  if (ownStory && (isStoryReply(message) || quoted && isStoryReply(quoted))) {
    if (author === 1 && /^(when('s| is) (the|your) appointment|when are you going)$/.test(text)) return 'thursday. i booked it yesterday';
    if (author === 1 && /^(do it|yes|yes get bangs|you should get bangs)$/.test(text)) return 'okay sending this to my hairdresser';
    if (author === 1 && /^(don'?t do it|no|no bangs|text me first)$/.test(text)) return "calling you before i go";
    if ((author === 3 || author === 23) && /^(what('s| is) (his|the dog'?s) name|who is (this|that))$/.test(text)) return author === 3 ? 'walter!' : 'ollie!';
    if (author === 2 && /^(where (is|was) this|which restaurant)$/.test(text)) return "the italian place we went to for mia's birthday";
    if (author === 2 && /^(what time|what time (is|was) (it|the reservation|your reservation))$/.test(text)) return 'we booked for 7';
    if (author === 6 && /^(who('s| is) this (for|about)|who is it for)$/.test(text)) return 'i will tell you in person';
    if (author === 9 && /^(who (did you add|is this for)|who's this for)$/.test(text)) return 'the person from saturday';
    if (author === 9 && /^(did they (see|watch) it|have they seen it|any reply)$/.test(text)) return 'not yet, i keep checking';
    if (author === 5 && /^(where('s| is) (the|your) lamp from|where did you get (it|the lamp))$/.test(text)) return 'facebook marketplace';
    if (author === 15 && context === story(15).slides[0] && /^(where('s| is) (the|your) (coat|jacket) from)$/.test(text)) return "it's mia's, i borrowed it";
  }

  const note = message.noteText ?? quoted?.noteText;
  if (author === 2 && note === FRIEND_NOTES[2]) {
    if (/^(yes|i'm in|im in)$/.test(text)) return 'okay, saturday then';
    if (/^(what time( on saturday)?|when( on saturday)?)$/.test(text)) return 'around 7?';
    if (/^(where|where are we (going|meeting))$/.test(text)) return "we haven't picked a place yet";
  }
  if (author === 1 && note === FRIEND_NOTES[1] && /^(i have it|it's at mine|its at mine|you left it (here|at mine))$/.test(text)) return 'thank you, can you bring it saturday?';
  if (author === 6 && note === FRIEND_NOTES[6] && /^(try |listen to |you might like ).{2,80}$/.test(text) && !/[?]/.test(message.text ?? '')) return 'adding it to the queue';

  if (/^(hey+|hi+|hello)( (mia|jules|sam|cam))?$/.test(text)) return 'hey!';
  if (/^(thank you|thanks|ty|thank you so much|thanks so much)$/.test(text)) return 'of course';
  if (/^(goodnight|good night|night)$/.test(text)) return 'night!';
  if (/^(❤️|🫶|🤍)+$/u.test(text)) return '🫶';
  const attachedContext = context || note || message.postId || quoted?.postId || message.attachment || quoted?.attachment
    || message.profileId !== undefined || quoted?.profileId !== undefined;
  if (!attachedContext) {
    if ((thread === '2' || thread === 'weekend') && /^(what time( saturday| on saturday)?|when( on saturday)?|saturday\??|where are we (going|meeting))$/.test(text)) return "we still haven't booked anything. are you free around 7?";
    if (thread === '1' && /^(can you (please )?send( me)? (the|those) (photos|pictures|originals)|send me the photos)$/.test(text)) return "they're in the album i sent you";
    if (thread === '513' && /^(yes|yeah|yep|i am)$/.test(text) && s.messages[thread]?.some(m => m.from === 513 && m.text === 'hey! are you in the saturday group?')) return 'oh good, jules said to message you';
  }

  // A caption containing an unrelated question shouldn't get a reaction to
  // the attachment. These short introductions explicitly refer to the share.
  const sharing = !text || /^(look( at this)?|this is (us|you)|thought of you|sending you this|you need to see this|watch this)$/.test(text);
  if (!sharing) return;
  if (message.attachment?.kind === 'photo') return DM_PHOTOS.find(p => p.text === message.attachment?.text)?.reply;
  if (message.attachment?.kind === 'voice') return DM_VOICES.find(v => v.text === message.attachment?.text)?.reply;
  if (message.attachment?.kind === 'sticker' && /^(❤️|🫶|🤍)$/u.test(message.attachment.text)) return '🫶';
  if (message.postId) {
    const shared = post(message.postId, s.posts);
    if (shared && shared.author !== author) return shared.dmReply;
  }
}

export function noticeDestination(notice: Notice) {
  if (notice.threadId) return { page: 'thread', id: notice.threadId };
  if (notice.storyId) return { page: 'activity', modal: { type: 'story' as const, id: notice.storyId } };
  if (notice.postId) return { page: 'post', id: notice.postId, modal: notice.commentId ? { type: 'comments' as const, id: notice.postId, extra: notice.commentId } : undefined };
  return { page: 'profile', id: String(notice.actor) };
}
