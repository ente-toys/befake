import type { Comment, Person, Post } from './world';

// A single authored account, outside the repeating parody catalog.
export const ENTE_ID = 1200;
export const ENTE_INTRO_ID = 'ente-intro';
export const ENTE_PERSON: Person = {
  id: ENTE_ID, username: 'ente', name: 'Ente', initials: 'E', color: '#092b1c', city: '',
  bio: 'Building a private place to share life with your friends.\nMore social. Less media.',
};

const brandPost = (content: Pick<Post, 'id' | 'slides' | 'caption' | 'actions' | 'comments' | 'dmReply'>): Post => ({
  ...content, scenarioId: content.id, topic: 'ente', author: ENTE_ID, type: 'post', mediaType: 'post',
  variants: [], variant: 0, duration: 9000, pinned: true, collection: 'All posts', location: '', audio: 'original audio',
  responses: { like: 'Liked', save: 'Saved', repost: 'Reposted to your profile' },
});
export const ENTE_POSTS: Post[] = [
  brandPost({
    id: ENTE_INTRO_ID,
    slides: ['befake is a parody of the stuff we scroll through every day'],
    caption: 'we made this to poke fun at what our feeds have become. we miss when social media was about keeping up with our friends',
    actions: { like: 'i feel seen', comment: 'how long have you been here?', repost: 'this explains my feed', share: 'you need to try this', save: 'waste more time later' },
    comments: ['i was supposed to be doing something', 'us too', 'okay but why am i still scrolling'],
    dmReply: 'they built a whole app for this',
  }),
  brandPost({
    id: 'ente-sharing',
    slides: ['More social.\nLess media.'],
    caption: 'We miss keeping up with our friends. We’re building a private place to share everyday life with them. Stay tuned.',
    actions: { like: 'i’d use this', comment: 'what would you share?', repost: 'this kind of feed', share: 'send to your people', save: 'come back to this' },
    comments: ['i just want to see my friends’ photos again', 'that’s what we miss too', 'keeping an eye on this'],
    dmReply: 'i’d actually like to see your photos again',
  }),
];
export const ENTE_REEL: Post = {
  ...brandPost({
    id: 'ente-ducks',
    slides: ['a duck running towards the camera\nwith a second duck trying to keep up'],
    caption: 'urgent duck business.',
    actions: { like: 'more ducks', comment: 'where are they going?', repost: 'quack', share: 'send the ducks', save: 'ducks for later' },
    comments: ['wait for the one at the back', 'they caught up', 'i need the full duck documentary'],
    dmReply: 'the second duck is me',
  }),
  type: 'reel', mediaType: 'reel', pinned: false, duration: 11000,
};
export const ENTE_TAGGED_POST: Post = {
  ...brandPost({
    id: 'mia-ente',
    slides: ['a little appreciation post for @ente'],
    caption: 'love how much care @ente puts into what they make. good people building cool things and looking out for our privacy. rooting for you.',
    actions: { like: 'good people', comment: 'leave them some love', repost: 'more of this', share: 'you’d like them', save: 'keep an eye on them' },
    comments: ['their whole vibe is so kind', 'exactly why i wanted to share this', 'following them now'],
    dmReply: 'they seem like good people',
  }),
  author: 1, tagged: [ENTE_ID], pinned: false, location: 'Chicago, IL',
};
export const ENTE_CONTENT = [...ENTE_POSTS, ENTE_REEL, ENTE_TAGGED_POST];
export function enteComments(p: Post): Comment[] {
  const authors = p.id === ENTE_TAGGED_POST.id ? [2, 1, 3] : p.id === ENTE_INTRO_ID ? [1, ENTE_ID, 3] : p.id === 'ente-sharing' ? [3, ENTE_ID, 2] : [2, ENTE_ID, 3];
  return p.comments.map((text, i) => ({ id: `${p.id}-c-${i}`, author: authors[i], text, likes: [12, 8, 6][i], replyTo: i === 1 ? `${p.id}-c-0` : undefined }));
}
