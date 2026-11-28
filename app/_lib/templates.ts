import type { Scenario } from './scenarios';
import type { Draft } from './state';

type Template = Pick<Scenario, 'id' | 'topic' | 'slides' | 'caption' | 'actions' | 'responses' | 'comments' | 'collection' | 'dmReply'> & { name: string; type: Draft['type']; closeFriends?: boolean };
function moment(id: string, name: string, type: Draft['type'], topic: string, slides: string[], caption: string,
  actions: [string, string, string, string, string], comments: [string, string, string], collection: string, dmReply: string, closeFriends = false): Template {
  return { id, name, type, topic, slides, caption, actions: { like: actions[0], comment: actions[1], repost: actions[2], share: actions[3], save: actions[4] }, comments, collection, dmReply, closeFriends,
    responses: { like: 'Liked', save: `Saved to ${collection}`, repost: 'Reposted to your profile' } };
}

// Original camera-roll choices, independent of the public feed catalog.
// Keep the admission in the photo text; friends can reply like ordinary people.
export const templates: Template[] = [
  moment('first-guests', 'Housewarming', 'post', 'home',
    ['my housewarming photos before i let anyone sit on the couch', 'the people i bought all those snacks for'], 'come over again soon',
    ['looks like home', 'when can i come over?', 'our next hangout', 'we should visit', 'remember the snacks'],
    ['your place looks so good', 'thank you for having us', 'left my charger there'], 'places with my friends', 'when can i come over?'),
  moment('one-more-photo', 'Felt cute', 'post', 'style',
    ['me asking for one more photo after saying the first one was perfect'], 'thanks for taking these',
    ['this was the one', 'who took these?', 'i ask for another too', 'this is us taking photos', 'keep the pose'],
    ['you said one more four times', 'this one came out good', 'sending you the rest now'], 'photo ideas', 'i would have asked for another too'),
  moment('online-now', 'Thirst trap', 'post', 'dating',
    ['a mirror photo i posted after checking you were online'], 'heading out',
    ['yes, i saw it', 'where are you going?', 'subtle enough', 'who is this for?', 'keep this photo'],
    ['oh hi', 'love this fit', 'where are we going'], 'photos i came back to', 'you know who this is for'),
  moment('grad-photos', 'Graduation', 'post', 'life',
    ["my graduation photos before i figure out what i'm doing next", 'my parents making me hold the diploma up again'], 'we did it',
    ['proud of you', 'congratulations!', 'we made it through', 'look who graduated', 'keep this day'],
    ['so proud of you', 'your mom looks so happy', 'we need to celebrate'], 'days to remember', 'we should take you out to celebrate'),
  moment('tattoo-reveal', 'New tattoo', 'post', 'style',
    ['a tattoo reveal posted before i tell my parents'], 'little update',
    ['looks good', 'did it hurt?', 'want one too', 'they finally got it', 'save the artist'],
    ['you finally got it', 'who did this?', 'the placement is so nice'], 'tattoo ideas', 'that is the one you showed me'),
  moment('saved-your-seat', 'Dinner out', 'post', 'friends',
    ['a photo of the empty chair i saved for my friend running late'], 'ordered you fries',
    ['save me some', 'are you still there?', 'my usual seat', 'hurry up', 'remember this place'],
    ['i was ten minutes away', 'those fries were good', 'same time next week?'], 'dinner with friends', "i'm on my way"),
  moment('reunion-outfit', 'Old friends', 'post', 'friends',
    ["the outfit i bought for the reunion i said i wasn't going to"], 'so good to see everyone',
    ['glad you came', 'send the group photo', 'we should do this again', 'look who showed up', 'keep the group photo'],
    ['you made it!!', 'send me the group one', 'same place next year'], 'people i miss', 'glad you went'),
  moment('new-shoes-walk', 'New shoes', 'post', 'style',
    ['my new shoes on the walk where they gave me blisters'], 'first outing',
    ['they look good though', 'are they comfortable?', 'also bought these', 'talk me out of these', 'check my size'],
    ['what size did you get?', 'mine took weeks to break in', 'love that color'], 'shoes to try on first', 'have they broken in yet?'),
  moment('desk-tour', 'Desk tour', 'reel', 'work',
    ['my desk setup tour with the work laptop hidden'], 'where i get things done',
    ['nice setup', "what's the keyboard?", 'need to clear my desk', 'look at this desk', 'save the setup'],
    ["what's the keyboard called?", 'where do the cables go?', 'the lamp is nice'], 'desk ideas', 'where did you get that lamp?'),
  moment('second-suitcase', 'Pack with me', 'reel', 'travel',
    ["me packing a second suitcase for the outfits i'm filming"], 'three nights away',
    ['like the outfits', 'what airline allows this?', 'i pack like this', 'us for a weekend', 'save the packing list'],
    ['how long are you going for?', 'i need the blue shirt', 'leave room for the way back'], 'before the next trip', 'how much was the extra bag?'),
  moment('newsletter-launch', 'Big announcement', 'reel', 'work',
    ["a big announcement reel for the newsletter i haven't started"], 'been working on something',
    ['good luck with it', 'where can i sign up?', 'support my friend', 'they are starting this', 'read the first issue'],
    ['signed up', 'what are you writing about?', 'excited to read it'], 'things to read', 'i signed up for the first one'),
  moment('makeup-list', 'Makeup routine', 'reel', 'beauty',
    ['a no-makeup tutorial with the products listed in two comments'], 'everyday makeup',
    ['looks natural', 'which concealer?', 'my five-minute face', 'can you do mine?', 'try this on saturday'],
    ['what shade are you using?', 'i have that blush', 'how long does this take?'], 'makeup to try', 'what blush is that?'),
  moment('meal-prep-bag', 'Meal prep', 'reel', 'food',
    ['my meal prep filmed from the side without the takeout bag'], 'set for the week',
    ['looks good', 'what did you make?', 'starting next week', 'should we prep lunches?', 'save for sunday'],
    ['what sauce is that?', 'how many days does it keep?', 'i need those containers'], 'lunches for work', 'we can make enough for both of us'),
  moment('first-order', 'Small business', 'reel', 'work',
    ['me packing an order i placed from my other account'], 'pack an order with me',
    ['nice packaging', 'when do you ship?', 'support a small business', 'look what they make', 'buy one on payday'],
    ['the wrapping is so cute', 'do you ship to canada?', 'sending this to my sister'], 'gifts from small shops', 'this would be a good gift'),
  moment('dance-take', 'Dance attempt', 'reel', 'friends',
    ['the dance take where we both forget the same part'], 'posting it anyway',
    ['keep this take', 'how many tries?', 'our best attempt', 'we should learn this', 'learn it later'],
    ['we were so close', 'the ending 😭', 'please send me the other takes'], 'things to try with friends', 'we would mess up that exact part'),
  moment('time-advice', 'Quick advice', 'reel', 'motivation',
    ['another time-management reel which you will forget in ten minutes'], 'make time for yourself',
    ['ten minutes starts now', 'where do i start?', 'sounds like a plan', 'watch this on your break', 'add it to the list'],
    ['needed the reminder', 'trying this tomorrow', 'i should put my phone down'], 'advice i saved', 'i watched this instead of getting ready'),
  moment('new-close-friend', 'Close friends', 'story', 'dating',
    ['a close friends story i added you to five minutes ago'], 'small circle',
    ['glad i made the list', 'am i new here?', 'close enough', 'did you get this too?', 'keep this one'],
    ['wait am i on close friends now', 'hi', 'cute photo'], 'little updates', 'wait were you on that list before', true),
  moment('song-requests', 'Song request', 'story', 'music',
    ['me asking for song recommendations so you have a reason to reply'], 'need something new',
    ['i have one', 'send a song', 'taking requests too', 'they would like your playlist', 'listen on the way home'],
    ['sending you a playlist', 'what kind of music?', 'check your messages'], 'songs from friends', 'send them the playlist you made'),
  moment('bag-price-tag', 'Sale find', 'story', 'shopping',
    ['the price tag folded over in the photo of my new bag'], 'found this today',
    ['good find', 'how much was it?', 'need a new bag', 'is this your color?', 'look for it on sale'],
    ['where did you find it?', 'love the shape', 'does it fit a laptop?'], 'bags to look for', 'that is the shape you were looking for'),
  moment('train-update', 'Running late', 'story', 'friends',
    ['a story from the train before i answer the texts asking where i am'], 'on my way',
    ["you're alive", 'which stop are you at?', 'also running late', 'they are on the train', 'remember this excuse'],
    ['we got a table', 'what stop are you at?', 'text me when you get here'], 'plans with friends', 'they should be here soon'),
  moment('birthday-reposts', 'Birthday wishes', 'story', 'friends',
    ['the fourth birthday repost, included so nobody feels left out'], 'love you all',
    ['happy birthday again', 'what are the plans?', 'adding mine too', 'we need to call them', 'remember their birthday'],
    ['hope you had a good day', 'see you tonight', 'happy birthday!!'], 'birthdays to remember', 'we should call before it gets late'),
  moment('dad-review', 'Family chat', 'story', 'family',
    ["my dad replying 'nice' to the photo i spent an hour choosing"], 'his review is in',
    ['he liked it', 'what did your mom say?', 'my dad too', 'send this to dad', 'keep his review'],
    ['my dad sends a thumbs up', 'he means it', 'the photo is nice though'], 'family messages', 'my dad would say the same thing'),
  moment('arrivals-board', 'Finally here', 'story', 'friends',
    ["the arrivals board while i wait for the friend i haven't seen all year"], 'ten more minutes',
    ['finally', 'did they land?', 'need to book my visit', 'look who is coming home', 'remember this weekend'],
    ['have the best time', 'send photos', 'give them a hug from me'], 'visits to plan', 'we need to book our visit'),
  moment('ask-myself', 'Question box', 'story', 'life',
    ["a question box i'm about to answer from my second account"], 'ask me anything',
    ['i have questions', 'start with an easy one', 'taking questions too', 'what should we ask?', 'come back for answers'],
    ['where is your jacket from?', 'how was your weekend?', 'when are you visiting?'], 'things to ask', 'ask them about the trip'),
];

export function draftForType(type: Draft['type'], index = templates.findIndex(t => t.type === type)): Draft {
  const t = templates[index];
  return { type, template: index, templateId: t.id, slides: [...t.slides], caption: t.caption, closeFriends: !!t.closeFriends };
}

// Edited scenes receive ordinary feedback instead of unrelated scripted details.
export function publishingCopy(template: Template, slides: string[]) {
  const original = slides.length === template.slides.length && slides.every((slide, i) => slide.trim() === template.slides[i].trim());
  if (original) return { actions: template.actions, comments: template.comments, responses: template.responses, collection: template.collection, dmReply: template.dmReply };
  return {
    actions: { like: 'like this', comment: 'leave a comment', repost: 'put this on my profile', share: 'send to a friend', save: 'keep for later' },
    comments: ['love this', 'nice one', 'glad you posted'],
    responses: { like: 'Liked', save: 'Saved to things i meant to remember', repost: 'Reposted to your profile' },
    collection: 'things i meant to remember', dmReply: 'thanks for sending this',
  };
}
