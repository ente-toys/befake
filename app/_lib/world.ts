import { SCENARIOS, type Scenario } from './scenarios';
import { ENTE_ID, ENTE_PERSON, ENTE_CONTENT, ENTE_INTRO_ID, enteComments } from './ente';

export type Person = { id: number; username: string; name: string; bio: string; city: string; initials: string; color: string };
export type Post = Scenario & { scenarioId?: string; author: number; type: 'post' | 'reel'; createdAt?: number; personal?: boolean; audioAuthor?: number; duration: number; variant: number; tagged?: number[]; pinned?: boolean };
export type Comment = { id: string; author: number; text: string; likes: number; replyTo?: string; createdAt?: number };
export type Story = { id: string; author: number; slides: string[]; createdAt?: number; poll?: { question: string; options: [string, string] }; closeFriends?: boolean; pollSlide?: number; postId?: string };
export const PEOPLE_COUNT = ENTE_ID + 1;
export const SELF = 0;

const cast = [
  ['avery.jpg', 'Avery', '23 / chicago\nmostly here to send things to jules'],
  ['mia.chen', 'Mia Chen', 'chicago\nusually wearing someone else’s jacket'],
  ['jules.jpeg', 'Jules', 'we should go somewhere'],
  ['sam.r', 'Sam Rivera', 'send me the dog one'],
  ['nate.cooks', 'Nate', 'easy meals\nusually several pans'],
  ['leah.b', 'Leah Brooks', 'a few things i’ve picked up over the years'],
  ['cam.wav', 'Cam', 'probably listening to something'],
  ['ella.afterwork', 'Ella', 'trying to be a morning person'],
  ['noah.zip', 'Noah', 'one more game'],
  ['zoe.reads', 'Zoe', 'currently reading several first chapters'],
  ['ben.park', 'Ben Park', 'chicago / weekends outside'],
  ['liv.lately', 'Liv', 'i’ll link it when i find it'],
  ['max.onbreak', 'Max', 'sent from my lunch break'],
  ['priya.patel', 'Priya', 'food first, everything else after'],
  ['kai.mp3', 'Kai', 'yes i know this song'],
  ['ruby.wears', 'Ruby', 'outfits / the same boots'],
  ['theo.notes', 'Theo', 'one semester at a time'],
  ['dani.moves', 'Dani', 'some days i go to the gym'],
  ['alex.here', 'Alex', 'hi'],
  ['sofia.away', 'Sofia', 'home for now'],
  ['owen.eats', 'Owen', 'will travel for a sandwich'],
  ['grace.pages', 'Grace', 'books i’ve read and books i own'],
  ['miles.film', 'Miles', '35mm / can you stand there again'],
  ['ava.and.ollie', 'Ava', 'ollie is the dog'],
  ['finn.outside', 'Finn', 'taking the long way'],
  ['lily.rose', 'Lily', 'it made sense at the time'],
  ['eli.offline', 'Eli', 'back in five'],
  ['chloe.makes', 'Chloe', 'working on it'],
  ['jay.steps', 'Jay', 'the shoes are staying in the box'],
  ['emma.coffee', 'Emma', 'same order, different place'],
  ['luca.design', 'Luca', 'moving things two pixels to the left'],
  ['iris.again', 'Iris', 'secondhand / first choice'],
];
const firstNames = ['Taylor', 'Jordan', 'Casey', 'Morgan', 'Riley', 'Jamie', 'Sydney', 'Drew', 'Quinn', 'Parker', 'Reese', 'Harper', 'Charlie', 'Blair', 'Rowan', 'Cameron', 'Bailey', 'Sage', 'Logan', 'Reagan', 'Jesse', 'Hayden', 'Dakota', 'Skyler'];
const lastNames = ['Miller', 'Chen', 'Wilson', 'Rivera', 'Park', 'Patel', 'Brooks', 'Lee', 'Davis', 'Reed', 'Walker', 'Garcia', 'Kim', 'Bell', 'Gray', 'Woods', 'Ross', 'Young', 'Hayes', 'Stone', 'Lane', 'Fox', 'Cole', 'Hill', 'Cruz', 'Reyes', 'Baker', 'West', 'Allen', 'Evans', 'Green', 'King', 'Adams', 'Scott', 'Wright', 'Clark', 'Perez', 'Flores', 'Moore', 'Cook', 'Lewis', 'Ward', 'Price', 'Diaz', 'James', 'Nguyen', 'Shah', 'Grant', 'Ford', 'Banks'];
const bios = ['photos i didn’t delete', 'home for the weekend', 'trying a few things', 'here sometimes', 'mostly friends and food', 'a little bit of everything', 'see you around', 'still figuring it out'];
const cities = ['Chicago, IL', 'Brooklyn, NY', 'Austin, TX', 'Los Angeles, CA', 'Portland, OR', 'Seattle, WA', 'Boston, MA', 'Denver, CO'];
export function hash(n: number) { let x = Math.imul(n ^ 0x45d9f3b, 0x45d9f3b); x ^= x >>> 16; return x >>> 0; }
export function person(id: number): Person {
  id = Math.max(0, Math.min(PEOPLE_COUNT - 1, Math.floor(Number(id)) || 0));
  if (id === ENTE_ID) return ENTE_PERSON;
  const c = cast[id];
  const first = firstNames[(id - 32 + firstNames.length * 10) % firstNames.length];
  const last = lastNames[Math.floor(Math.max(0, id - 32) / firstNames.length) % lastNames.length];
  const name = c?.[1] ?? `${first} ${last}`;
  return { id, username: c?.[0] ?? `${first.toLowerCase()}.${last.toLowerCase()}${id > 1100 ? id : ''}`, name, bio: c?.[2] ?? bios[hash(id) % bios.length], city: id < 4 ? cities[0] : cities[hash(id + 2) % cities.length], initials: name.split(' ').map(s => s[0]).slice(0, 2).join(''), color: ['#292929', '#303030', '#373737', '#3e3e3e'][id % 4] };
}
export const MAIN_PEOPLE = Array.from({ length: 32 }, (_, i) => person(i));
export function baseFollows(from: number, to: number) {
  if (from === ENTE_ID) return false;
  if (to === ENTE_ID) return [1, 2, 3, 6, 9, 14, 23, 27].includes(from);
  return from !== to && (from < 4 && to < 4 || hash(from * 1291 + to * 31) % 100 < (from === 0 ? 51 : to === 0 ? 44 : 12));
}
export function relationshipIds(id: number, direction: 'followers' | 'following', overrides: Record<string, boolean> = {}, followers: Record<string, boolean> = {}) {
  return Array.from({ length: PEOPLE_COUNT }, (_, i) => i).filter(i => {
    const from = direction === 'followers' ? i : id, to = direction === 'followers' ? id : i;
    if (to === 0 && followers[from] !== undefined) return followers[from];
    return from === 0 && overrides[to] !== undefined ? overrides[to] : baseFollows(from, to);
  });
}
// Released catalog blocks never change their stride: old saves, comments, links,
// and playheads keep their original scenario and edition when content is added.
const ORIGINAL_SCENARIOS = 160;
const EDITIONS = 12;
const CATALOG_BLOCKS = [160, 23, 18, 20, 12, 1, 10, 32, 20, SCENARIOS.length - 296];
function cadenceGap(s: Scenario, reels: boolean) { return s.cadence === 'forgettable' ? reels ? 10 : 18 : s.cadence === 'thirst' ? 2 : 0; }
function cadenceFits(s: Scenario, recent: Scenario[], reels: boolean) {
  const gap = cadenceGap(s, reels);
  return !gap || !recent.slice(-gap).some(previous => previous.cadence === s.cadence);
}
export function catalogSize() { return SCENARIOS.length * EDITIONS; }
export function canonicalPostId(scenario: number, edition = 0) {
  let scenarioOffset = 0, postOffset = 0;
  for (const count of CATALOG_BLOCKS) {
    if (scenario < scenarioOffset + count) return `p-${postOffset + scenario - scenarioOffset + edition * count}`;
    scenarioOffset += count; postOffset += count * EDITIONS;
  }
  return 'p-0';
}
function catalogSlot(index: number) {
  index %= catalogSize();
  let scenarioOffset = 0;
  for (const count of CATALOG_BLOCKS) {
    if (index < count * EDITIONS) return { scenario: scenarioOffset + index % count, variant: Math.floor(index / count) };
    index -= count * EDITIONS; scenarioOffset += count;
  }
  return { scenario: 0, variant: 0 };
}
// The openings are edited by scenario name, independently of immutable catalog IDs.
// Home and Reels have separate fixed sequences; browsing one never reorders the other.
const HOME_OPENING = [
  'photo-dump', 'self-made-family-house', 'headphones-ad-listening', 'forgotten-reel',
  'ai-vacation', 'dog-and-stick', 'correction-bait', 'paid-closeness', 'beach-dump',
];
const REEL_OPENING = [
  'forgotten-reel', 'shirt-off-weather-report', 'fake-podcast', 'cat-box',
  'brand-trip-itinerary', 'ai-fruit-drama', 'morning-routine-timecode', 'manifestation-bait', 'headphones-ad-listening',
];
const HOME_FEATURED = [
  'story-heart-analysis', 'thirst-trap-preapproval', 'staged-vulnerability',
  'morning-routine-timecode', 'self-made-family-house', 'saved-cafe-never-visited', 'apology-content',
  'private-like-count', 'post-date-thirst-trap', 'screen-time-exception',
  'deinfluencing-links', 'withheld-payoff', 'forgotten-fact-reel', 'mirror-turnaround',
  'comment-section-detour', 'manufactured-street-interview', 'corporate-brainrot',
];
const REEL_FEATURED = [
  'missing-movie-title', 'reaction-freeloading', 'endless-storytime',
  'slow-motion-hair', 'self-made-dads-car', 'corporate-brainrot',
  'deinfluencing-links', 'screen-time-exception', 'split-screen-story',
  'manufactured-street-interview', 'withheld-payoff', 'stretching-for-camera',
];
const orderedCatalogs = new Map<'home' | 'reels', string[]>();
export function catalogPostIds() { return orderedCatalog('home'); }
export function reelPostIds() { return orderedCatalog('reels'); }
function orderedCatalog(surface: 'home' | 'reels') {
  const cached = orderedCatalogs.get(surface);
  if (cached) return cached;
  const reelsOnly = surface === 'reels';
  const sceneIds = SCENARIOS.flatMap((s, i) => !reelsOnly || s.mediaType === 'reel' ? [i] : []);
  const sceneIndex = (id: string) => {
    const index = SCENARIOS.findIndex(s => s.id === id);
    if (!sceneIds.includes(index)) throw new Error(`Invalid ${surface} opening: ${id}`);
    return index;
  };
  const opening = (reelsOnly ? REEL_OPENING : HOME_OPENING).map(sceneIndex);
  const featured = (reelsOnly ? REEL_FEATURED : HOME_FEATURED).map(sceneIndex);
  const homeGap = reelsOnly ? 10 : 18;
  const ids: string[] = [];
  const recentScenes: number[] = [], recentReels: number[] = [];
  const headScenes: number[] = [], headReels: number[] = [];
  let cardsSinceAd = 0, reelsSinceAd = 0, lastAdTopic: string | undefined;
  const remember = (index: number) => {
    const scenario = SCENARIOS[index];
    if (headScenes.length < homeGap) headScenes.push(index);
    recentScenes.push(index);
    if (recentScenes.length > homeGap) recentScenes.shift();
    cardsSinceAd++;
    if (scenario.mediaType === 'reel') {
      if (headReels.length < 10) headReels.push(index);
      reelsSinceAd++;
      recentReels.push(index);
      if (recentReels.length > 10) recentReels.shift();
    }
    if (scenario.isAd) {
      cardsSinceAd = 0;
      if (scenario.mediaType === 'reel') reelsSinceAd = 0;
      lastAdTopic = scenario.topic;
    }
  };
  let lastReelAuthor: number | undefined;
  let lastReelTopic: string | undefined;
  for (let edition = 0; edition < EDITIONS; edition++) {
    const remaining = [...sceneIds];
    const order: number[] = [];
    const adCount = sceneIds.filter(i => SCENARIOS[i].isAd).length;
    // Space ads at fixed intervals throughout each complete edition.
    // Separate Reel spacing also applies after photo posts have been filtered out.
    const adPositions = Array.from({ length: adCount }, (_, i) =>
      i === 0 && edition === 0 ? 8 : Math.floor((i + .5) * sceneIds.length / adCount));
    const reelCount = SCENARIOS.filter(s => s.mediaType === 'reel').length;
    const reelAdCount = SCENARIOS.filter(s => s.isAd && s.mediaType === 'reel').length;
    const reelAdPositions = Array.from({ length: reelAdCount }, (_, i) =>
      Math.floor((i + .5) * reelCount / reelAdCount));
    let adsPlaced = 0, reelsPlaced = 0, reelAdsPlaced = 0;
    while (remaining.length) {
      const previous = order.length ? SCENARIOS[order[order.length - 1]] : ids.length ? post(ids[ids.length - 1]) : undefined;
      const counts = new Map<number, number>();
      remaining.forEach(i => counts.set(SCENARIOS[i].author, (counts.get(SCENARIOS[i].author) ?? 0) + 1));
      const canFollow = (i: number) => SCENARIOS[i].author !== previous?.author
        && (SCENARIOS[i].mediaType !== 'reel' || SCENARIOS[i].author !== lastReelAuthor);
      const availableAds = remaining.filter(i => SCENARIOS[i].isAd && canFollow(i)
        && cardsSinceAd >= (reelsOnly ? 6 : 8) && (SCENARIOS[i].mediaType !== 'reel' || reelsSinceAd >= 6));
      const adDue = order.length >= adPositions[adsPlaced];
      const reelAdDue = reelsPlaced >= reelAdPositions[reelAdsPlaced];
      const ordinary = remaining.filter(i => !SCENARIOS[i].isAd);
      // The edited opening may contain an early ad. Finish the last edition's
      // ads in time to leave ordinary cards on both sides of the loop seam.
      const remainingVideo = remaining.filter(i => SCENARIOS[i].mediaType === 'reel');
      const dueAds = availableAds.filter(i => adDue || reelAdDue && SCENARIOS[i].mediaType === 'reel'
        || edition === EDITIONS - 1 && (remaining.length <= homeGap + (adCount - adsPlaced) * 9
          || SCENARIOS[i].mediaType === 'reel' && remainingVideo.length <= 10 + (reelAdCount - reelAdsPlaced) * 7));
      const pool = dueAds.length ? dueAds : ordinary;
      const candidates = pool.length ? pool : remaining;
      const recentHome = recentScenes.map(j => SCENARIOS[j]), recentVideo = recentReels.map(j => SCENARIOS[j]);
      const cadenceCounts = new Map<Scenario['cadence'], { home: number; video: number }>();
      remaining.forEach(i => {
        const s = SCENARIOS[i];
        if (!s.cadence) return;
        const count = cadenceCounts.get(s.cadence) ?? { home: 0, video: 0 };
        count.home++; if (s.mediaType === 'reel') count.video++;
        cadenceCounts.set(s.cadence, count);
      });
      // Reserve enough ordinary cards to separate the remaining recurring premises.
      // Without this, greedy selection can leave two similar subjects at the tail.
      const cadenceDue = (i: number) => {
        const s = SCENARIOS[i];
        if (!s.cadence) return false;
        const count = cadenceCounts.get(s.cadence)!;
        return remaining.length <= count.home * (cadenceGap(s, reelsOnly) + 1) + homeGap
          || s.mediaType === 'reel' && remainingVideo.length <= count.video * (cadenceGap(s, true) + 1) + 10;
      };
      const fitsCadence = (i: number) => cadenceFits(SCENARIOS[i], recentHome, reelsOnly)
        && (SCENARIOS[i].mediaType !== 'reel' || cadenceFits(SCENARIOS[i], recentVideo, true));
      const spaced = candidates.filter(i => canFollow(i) && fitsCadence(i));
      const eligible = spaced.length ? spaced : candidates;
      const score = (i: number) => {
        const s = SCENARIOS[i], reel = s.mediaType === 'reel';
        return (s.author === previous?.author || reel && s.author === lastReelAuthor ? -10000 : 0)
          + (recentScenes.includes(i) || reel && recentReels.includes(i) ? -2000 : 0)
          + (s.topic === previous?.topic ? -1000 : 0)
          + (reel && s.topic === lastReelTopic ? -1000 : 0)
          + (s.isAd && s.topic === lastAdTopic ? -1000 : 0)
          + (s.isAd && reel ? reelsPlaced >= reelAdPositions[reelAdsPlaced] ? 2500 : -2500 : 0)
          + (cadenceDue(i) ? 4000 : 0)
          // Finish subjects from the opening before the tail reaches the loop boundary.
          + (edition === EDITIONS - 1 && remaining.length < 80 && (headScenes.includes(i) || headReels.includes(i)
            || s.author === SCENARIOS[headScenes[0]].author || s.author === SCENARIOS[headReels[0]].author) ? 3000 : 0)
          + (counts.get(s.author) ?? 0) * 32
          // Rotate the tie-break between editions using catalog position, never chance.
          + (SCENARIOS.length - (i + edition * 37) % SCENARIOS.length) / SCENARIOS.length;
      };
      const featuredNext = (edition === 0 ? featured : []).find(i => eligible.includes(i) && canFollow(i) && SCENARIOS[i].topic !== previous?.topic
        && (SCENARIOS[i].mediaType !== 'reel' || SCENARIOS[i].topic !== lastReelTopic));
      const next = edition === 0 && order.length < opening.length ? opening[order.length]
        : featuredNext !== undefined && !eligible.some(cadenceDue) ? featuredNext
        : eligible.reduce((best, i) => score(i) > score(best) ? i : best);
      remaining.splice(remaining.indexOf(next), 1);
      order.push(next);
      remember(next);
      if (SCENARIOS[next].isAd) adsPlaced++;
      if (SCENARIOS[next].mediaType === 'reel') {
        reelsPlaced++;
        if (SCENARIOS[next].isAd) reelAdsPlaced++;
        lastReelAuthor = SCENARIOS[next].author;
        lastReelTopic = SCENARIOS[next].topic;
      }
    }
    ids.push(...order.map(i => canonicalPostId(i, edition)));
  }
  if (!reelsOnly) ids.unshift(ENTE_INTRO_ID);
  orderedCatalogs.set(surface, ids);
  return ids;
}
export function postId(index: number) { return `p-${Math.max(0, Math.floor(index)) % catalogSize()}`; }
export function scenarioAt(index: number) { return SCENARIOS[((index % SCENARIOS.length) + SCENARIOS.length) % SCENARIOS.length]; }
export function slideCopy(text: string, count: number) {
  return text.replace(/slide\s+(\d+)/gi, (reference, index) => Number(index) > count ? 'this one' : reference);
}
export function postCopy(p: Post): Post {
  return { ...p, actions: Object.fromEntries(Object.entries(p.actions).map(([key, value]) => [key, slideCopy(value, p.slides.length)])) as Post['actions'], comments: p.comments.map(text => slideCopy(text, p.slides.length)) };
}
export function post(id: string, personal: Post[] = []): Post | undefined {
  const own = personal.find(p => p.id === id); if (own) return postCopy(own);
  const authored = ENTE_CONTENT.find(p => p.id === id); if (authored) return postCopy(authored);
  const match = /^p-(\d+)$/.exec(id), profile = /^u-(\d+)-(\d+)$/.exec(id);
  if (!match && !profile) return undefined;
  let index = Number(match?.[1] ?? profile?.[2]);
  if (!Number.isSafeInteger(index) || index > 1e9) return undefined;
  const slot = catalogSlot(index);
  let scenario = SCENARIOS[slot.scenario], author = scenario.author;
  if (profile) {
    author = Number(profile[1]); if (author >= ENTE_ID) return undefined;
    const eligible = SCENARIOS.slice(0, ORIGINAL_SCENARIOS).filter(s => s.author === (author === 0 ? 1 : (author - 1) % 31 + 1));
    scenario = eligible[index % eligible.length] ?? scenario;
  }
  const variant = profile ? Math.floor(index / Math.max(1, SCENARIOS.slice(0, ORIGINAL_SCENARIOS).filter(s => s.author === (author === 0 ? 1 : (author - 1) % 31 + 1)).length)) : slot.variant;
  const take = (variant - 1) % Math.max(1, scenario.variants.length);
  const body = variant === 0 ? scenario.slides : [scenario.variants[take] ?? scenario.slides[0]];
  const caption = variant === 0 ? scenario.caption : scenario.variantCaptions?.[take] ?? scenario.caption;
  const comments = variant === 0 ? scenario.comments : scenario.variantComments?.[take] ?? scenario.comments;
  return postCopy({ ...scenario, id, scenarioId: scenario.id, author, slides: body, caption, comments, duration: 9000 + hash(index) % 10000, variant, type: scenario.mediaType });
}
export function profilePostIds(author: number) {
  const authored = ENTE_CONTENT.filter(p => p.author === author).map(p => p.id);
  if (author === ENTE_ID) return authored;
  const canonical = SCENARIOS.flatMap((s, i) => s.author === author ? [canonicalPostId(i)] : []);
  const originalCount = SCENARIOS.slice(0, ORIGINAL_SCENARIOS).filter(s => s.author === author).length;
  return [...authored, ...canonical, ...Array.from({ length: 24 }, (_, i) => `u-${author}-${i + originalCount}`)];
}
export function audioPostIds(audio: string, owner: number | undefined, personal: Post[] = []) {
  const catalog = SCENARIOS.flatMap((scenario, index) => owner === undefined || scenario.author === owner ? Array.from({ length: scenario.variants.length + 1 }, (_, edition) => canonicalPostId(index, edition)) : []);
  const candidates = [...personal.map(p => p.id), ...ENTE_CONTENT.map(p => p.id), ...catalog, ...(owner === undefined ? [] : profilePostIds(owner))];
  return [...new Set(candidates)].filter(id => { const p = post(id, personal); return p && (p.type === 'reel' || p.personal && p.audio !== 'original audio') && p.audio === audio && (owner === undefined || (p.audioAuthor ?? p.author) === owner); });
}
export function seededComments(p: Post): Comment[] {
  if (p.personal) return [];
  if (ENTE_CONTENT.some(item => item.id === p.id)) return enteComments(p);
  return p.comments.map((text, i) => ({ id: `${p.id}-c-${i}`, author: i === 1 ? p.author : (p.author + i * 3 + 1) % 31 + 1, text, likes: (hash(p.id.length * 13 + i) % 29), replyTo: i === 1 ? `${p.id}-c-0` : undefined }));
}
export function likesFor(p: Post) { return p.author === ENTE_ID ? [83, 41, 36][ENTE_CONTENT.findIndex(item => item.id === p.id)] ?? 0 : 17 + hash(p.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)) % 470; }
export function likersFor(p: Post) { return Array.from({ length: likesFor(p) }, (_, i) => 1 + (i * 7 + p.author) % (ENTE_ID - 1)); }
export const STORY_AUTHORS = [1, 6, 2, 3, 17, 15, 9, 5, 13, 7, 14, 23, 29, 4];
// Fixed editorial rank within each group; a green ring identifies the audience,
// not a separate ranking category.
const unseenStoryAuthors = new Set([1, 6, 9, 7, 29]);
export function initialStorySeen(): Record<string, boolean> {
  return Object.fromEntries(STORY_AUTHORS.map(author => [`s-${author}`, !unseenStoryAuthors.has(author)]));
}
export function storyAuthorIds(seen: Record<string, boolean>): number[] {
  return [...STORY_AUTHORS.filter(id => !seen[`s-${id}`]), ...STORY_AUTHORS.filter(id => seen[`s-${id}`])];
}
export const ONLINE_FRIENDS = [2, 3, 1] as const;
export const isFriendOnline = (id: number) => ONLINE_FRIENDS.some(friend => friend === id);
const storyCopy: Record<number, string[]> = {
  0: ['a selfie i posted hoping cam would see it'],
  1: ['me asking about bangs with the appointment already booked', 'another photo because i like my hair in this one'],
  2: ['the dinner reservation we made after two weeks of messages', 'everyone waiting while i photograph the food', 'the group photo i asked someone at the next table to take'],
  3: ['walter bringing his branch home', 'the branch beside the smaller stick he already owns'],
  6: ['the song i hope they take personally', 'a second song because they watched the first one without replying'],
  17: ['a gym mirror selfie with the workout barely in the caption', 'the same pose with my shirt pulled up a little'],
  15: ['my outfit before i spend the evening asking if anyone took photos', 'the shoes i will change out of after this photo'],
  7: ['a walk i planned around the cafe stop', 'the coffee i carried around until i found somewhere to photograph it'],
  5: ['my new lamp in the corner i tidied for it', 'the same corner with the lamp switched on'],
  13: ['the sandwich i waited 45 minutes for', 'half the sandwich after my friend asks for a bite'],
  9: ['a selfie posted to close friends right after i added my crush'],
  14: ['my favorite song filmed from the crowd', 'the chorus with my singing closest to the microphone'],
  23: ['ollie asleep holding his toy', 'another photo because he moved his paw'],
  29: ['my usual coffee posted as a small life update', 'the second coffee i ordered so i could stay here'],
  4: ['dinner photographed before i add more sauce', 'the same meal packed into a container for lunch'],
};
export function story(author: number): Story { return { id: `s-${author}`, author, slides: storyCopy[author] ?? [post(`u-${author}-0`)?.slides[0] ?? 'a photo from today'], closeFriends: author === 9, pollSlide: author === 1 ? 1 : undefined, poll: author === 1 ? { question: 'should i get bangs', options: ['yes', 'text me first'] } : undefined }; }
export const COLLECTIONS = ['All posts', 'when i start cooking', 'when i have space', 'trips with no dates', 'outfits i own none of', 'for a bad day', 'things to try'];
export const AUDIO_NAMES = ['original audio', 'the same eight seconds', 'a song you used to like', 'the quiet part', 'something from 2016'];
export function shortCount(n: number) { return n >= 10000 ? `${(n / 1000).toFixed(1)}K` : n.toLocaleString('en-US'); }
export function relativeTime(time?: number) { if (!time) return '2h'; const m = Math.max(0, Math.floor((Date.now() - time) / 60000)); return m < 1 ? 'now' : m < 60 ? `${m}m` : m < 1440 ? `${Math.floor(m / 60)}h` : `${Math.floor(m / 1440)}d`; }

export function highlightStory(author: number, index: number): Story {
  const source = profilePostIds(author)[(index * 3 + 1) % profilePostIds(author).length];
  const content = post(source)!;
  return { id: `highlight-${author}-${index}`, author, slides: [...content.slides], postId: source };
}
export function taggedPeople(p: Post) { if (p.id === 'p-0') return [0, 2, 3]; if (p.tagged) return p.tagged; return !p.personal && p.topic === 'life' ? [...new Set([0, 1, 2, 3].filter(id => id !== p.author))] : []; }
export function taggedPostIds(author: number) { return [...ENTE_CONTENT.filter(p => taggedPeople(p).includes(author)).map(p => p.id), ...SCENARIOS.flatMap((_, i) => taggedPeople(post(canonicalPostId(i))!).includes(author) ? [canonicalPostId(i)] : [])]; }
