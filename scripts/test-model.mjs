import assert from 'node:assert/strict';
import { test, after } from 'node:test';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import ts from 'typescript';

const directory = mkdtempSync(join(tmpdir(), 'befake-model-'));
for (const name of ['scenarios', 'ente', 'world', 'state', 'templates', 'mobile', 'conversations', 'playback']) {
  const source = readFileSync(new URL(`../app/_lib/${name}.ts`, import.meta.url), 'utf8');
  writeFileSync(join(directory, `${name}.js`), ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS } }).outputText);
}
const require = createRequire(import.meta.url);
const { ENTE_ID, ENTE_INTRO_ID, ENTE_POSTS, ENTE_REEL, ENTE_TAGGED_POST, ENTE_CONTENT } = require(join(directory, 'ente.js'));
const { SCENARIOS } = require(join(directory, 'scenarios.js'));
const { post, postId, catalogSize, canonicalPostId, catalogPostIds, reelPostIds, profilePostIds, person, PEOPLE_COUNT, relationshipIds, seededComments, taggedPeople, taggedPostIds, highlightStory, audioPostIds, postCopy } = require(join(directory, 'world.js'));
const { initialState, reducer } = require(join(directory, 'state.js'));
const { story, STORY_AUTHORS, storyAuthorIds } = require(join(directory, 'world.js'));
const { scriptedReply, messagePreview, isStoryReply, noticeDestination, DM_PHOTOS, DM_VOICES, FRIEND_NOTES } = require(join(directory, 'conversations.js'));
const { templates, publishingCopy, draftForType } = require(join(directory, 'templates.js'));
const { createReelWheel, gestureAxis, tabSwipeStep, reelSwipeStep, reelWheelStep, moveSheetTouch, sheetRelease, viewportLayout } = require(join(directory, 'mobile.js'));
after(() => rmSync(directory, { recursive: true, force: true }));
const reduce = (state, ...actions) => actions.reduce(reducer, state);

test('a new visit resets demo interactions, personal content, drafts and pending replies', () => {
  const baseline = initialState();
  const changed = reduce(baseline,
    { type: 'like', id: 'p-1' }, { type: 'save', id: 'p-1' },
    { type: 'repost', id: 'p-1', note: 'yes' }, { type: 'hide', id: 'p-2' },
    { type: 'storySeen', id: 's-1', value: true }, { type: 'vote', id: 's-1', vote: 1 },
    { type: 'send', thread: '2', message: { id: 'session-only', from: 0, text: 'hello', at: 0 } },
    { type: 'publish', post: { ...post('p-0'), id: 'personal-session', author: 0, personal: true } },
    { type: 'publish', story: { id: 'personal-story', author: 0, slides: ['today'] } },
    { type: 'draft', draft: draftForType('reel') },
    { type: 'profile', name: 'Changed', bio: 'changed' }, { type: 'note', text: 'hello' },
    { type: 'search', query: 'fruit' }, { type: 'removeFollower', id: 6 },
    { type: 'threadFolder', thread: '2', folder: 'general' });
  assert.equal(changed.posts.length, 1);
  assert.ok(changed.pending.length > 0);
  assert.ok(changed.messages['2'].some(m => m.id === 'session-only'));
  const fresh = initialState();
  for (const key of ['liked', 'saved', 'reposted', 'hidden', 'storySeen', 'storyVotes', 'posts', 'draft', 'profile', 'note', 'searches', 'followers', 'threadFolders', 'pending', 'publications']) {
    assert.deepEqual(fresh[key], baseline[key], key);
  }
  assert.ok(!fresh.messages['2'].some(m => m.id === 'session-only'));
  assert.ok(!fresh.stories.some(s => s.id === 'personal-story'));
  fresh.messages['2'].pop(); fresh.saved['p-0'].push('test');
  assert.equal(initialState().messages['2'].length, baseline.messages['2'].length);
  assert.deepEqual(initialState().saved['p-0'], baseline.saved['p-0']);
});

test('queued posts and reels appear only after sharing, exactly once, with their metadata intact', () => {
  for (const type of ['post', 'reel']) {
    const item = { ...post('p-0'), id: `queued-${type}`, type, personal: true, author: 0, caption: 'my caption', audio: 'the quiet part', tagged: [1, 2], location: 'At home', duration: 22000 };
    let s = reducer(initialState(), { type: 'queuePublication', post: item, at: 1000 });
    assert.equal(s.posts.length, 0);
    assert.equal(s.pending.length, 0, 'reactions cannot precede publication');
    assert.equal(s.draft, null);
    assert.equal(s.publications.length, 1);
    s = reducer(s, { type: 'queuePublication', post: item, at: 1000 });
    assert.equal(s.publications.length, 1, 'duplicate submit does not create a second upload');
    s = reducer(s, { type: 'tick', now: 2599 });
    assert.equal(s.posts.length, 0);
    const nextDraft = draftForType('story');
    s = reduce(s, { type: 'draft', draft: nextDraft }, { type: 'tick', now: 2600 });
    assert.equal(s.posts.length, 1);
    assert.deepEqual(s.posts[0], { ...item, createdAt: 2600 });
    assert.deepEqual(s.draft, nextDraft, 'an earlier upload must not erase the next composer draft');
    assert.equal(s.pending.length, 3);
    assert.ok(s.pending.every(e => e.due >= 7600));
    s = reduce(s, { type: 'tick', now: 2600 }, { type: 'publish', post: item });
    assert.equal(s.posts.length, 1);
    assert.equal(s.pending.length, 3);
    s = reducer(s, { type: 'tick', now: 3500 });
    assert.equal(s.publications.length, 0);
    assert.equal(s.posts.length, 1);
    assert.equal(initialState().posts.length, 0);
    assert.equal(initialState().publications.length, 0);
  }
});

test('queued stories keep audience, poll and source; completion does not open or mark them seen', () => {
  const item = { id: 'queued-story', author: 0, slides: ['first', 'second'], closeFriends: true, postId: 'p-0', poll: { question: 'coming?', options: ['yes', 'later'] } };
  let s = reducer(initialState(), { type: 'queuePublication', story: item, at: 0 });
  assert.equal(s.stories.length, 1);
  s = reducer(s, { type: 'tick', now: 1600 });
  assert.deepEqual(s.stories.at(-1), { ...item, createdAt: 1600 });
  assert.equal(s.storySeen[item.id], undefined);
  assert.equal(s.publications[0].completedAt, 1600);
  assert.equal(s.pending.length, 8);
  assert.ok(s.pending.every(e => e.due >= 4100));
  s = reducer(s, { type: 'tick', now: 2500 });
  assert.equal(s.publications.length, 0);
  assert.equal(s.stories.length, 2);
  assert.deepEqual(initialState().publications, []);
});

test('empty publications are rejected and multiple queued uploads complete independently', () => {
  let s = reducer(initialState(), { type: 'queuePublication', story: { id: 'empty', author: 0, slides: ['  '] }, at: 0 });
  assert.equal(s.publications.length, 0);
  const a = { ...post('p-0'), id: 'first-upload', personal: true, author: 0 };
  const b = { ...post('p-1'), id: 'second-upload', personal: true, author: 0 };
  s = reduce(s, { type: 'queuePublication', post: a, at: 0 }, { type: 'queuePublication', post: b, at: 600 }, { type: 'tick', now: 1600 });
  assert.deepEqual(s.posts.map(p => p.id), [a.id]);
  s = reducer(s, { type: 'tick', now: 2200 });
  assert.deepEqual(s.posts.map(p => p.id), [b.id, a.id]);
  assert.equal(s.pending.length, 6);
  s = reducer(s, { type: 'tick', now: 10000 });
  assert.equal(s.publications.length, 0);
  assert.equal(s.comments[a.id].length, 1);
  assert.equal(s.comments[b.id].length, 1);
});

test('new content keeps captions, actions, comment threads and shared replies on every edition', () => {
  assert.equal(SCENARIOS.slice(276, 296).length, 20);
  assert.equal(SCENARIOS.slice(296).length, 8);
  for (let index = 276; index < SCENARIOS.length; index++) {
    const scenario = SCENARIOS[index];
    for (let edition = 0; edition < 12; edition++) {
      const p = post(canonicalPostId(index, edition));
      assert.equal(p.caption, scenario.caption);
      assert.deepEqual(p.actions, scenario.actions);
      const comments = seededComments(p);
      assert.equal(comments[1].author, p.author);
      assert.equal(comments[1].replyTo, comments[0].id);
      assert.ok(Object.values(p.actions).every(label => label.length <= 32));
      assert.ok(p.slides.every(line => line.length < 145));
      const shared = reducer(initialState(), { type: 'send', thread: '2', message: { id: 'new-share', from: 0, postId: p.id, at: 0 } });
      assert.equal(shared.pending[0].message.text, scenario.dmReply);
    }
  }
  for (let index = 276; index < 296; index++) for (let edition = 0; edition < 12; edition++) {
    assert.equal(canonicalPostId(index, edition), `p-${3312 + index - 276 + edition * 20}`);
  }
  // Existing links retain the last release's 32-scenario block as well.
  for (let index = 244; index < 276; index++) for (let edition = 0; edition < 12; edition++) {
    assert.equal(canonicalPostId(index, edition), `p-${2928 + index - 244 + edition * 32}`);
  }
});

test('Home and Reels keep complete, deterministic catalogs across fresh module loads', () => {
  const home = catalogPostIds(), reels = reelPostIds();
  assert.equal(catalogPostIds(), home);
  assert.equal(reelPostIds(), reels);
  assert.equal(new Set(home).size, catalogSize() + 1);
  assert.deepEqual(new Set(reels), new Set(home.filter(id => post(id).type === 'reel')));
  assert.equal(new Set(reels).size, reels.length);
  // Re-evaluate the module so this checks fresh documents, not just memoization.
  delete require.cache[require.resolve(join(directory, 'world.js'))];
  const fresh = require(join(directory, 'world.js'));
  assert.deepEqual(fresh.catalogPostIds(), home);
  assert.deepEqual(fresh.reelPostIds(), reels);
  assert.deepEqual(home.slice(0, 9).map(id => post(id)), fresh.catalogPostIds().slice(0, 9).map(id => fresh.post(id)));
});

test('tab swipes require horizontal intent and reject jitter, vertical scrolling, and incomplete pulls', () => {
  assert.equal(tabSwipeStep(-90, 600, 'horizontal', 390), 1);
  assert.equal(tabSwipeStep(90, 600, 'horizontal', 390), -1);
  assert.equal(tabSwipeStep(-34, 45, 'horizontal', 390), 1);
  assert.equal(tabSwipeStep(-34, 500, 'horizontal', 390), 0);
  assert.equal(tabSwipeStep(-12, 10, 'horizontal', 320), 0);
  assert.equal(tabSwipeStep(-100, 100, 'vertical', 390), 0);
  assert.equal(tabSwipeStep(-100, 100, 'pending', 390), 0);
  assert.equal(tabSwipeStep(2, 500, 'horizontal', 390), 0);
});

test('a long trackpad momentum tail advances exactly one reel and a new swipe advances again', () => {
  let state = createReelWheel(), advances = 0;
  for (let at = 1000; at < 2200; at += 16) {
    const result = reelWheelStep(state, at < 1100 ? 24 : 4, at);
    state = result.next; advances += result.direction;
  }
  assert.equal(advances, 1);
  const next = reelWheelStep(state, 70, 2500);
  assert.equal(next.direction, 1);
  assert.equal(reelWheelStep(next.next, 60, 2516).direction, 0);
  assert.equal(reelWheelStep(next.next, -70, 2800).direction, -1);
});

test('wheel input during a pointer drag cannot queue another reel from its momentum', () => {
  const blocked = reelWheelStep(createReelWheel(), 80, 1000, true);
  assert.equal(blocked.direction, 0);
  assert.equal(reelWheelStep(blocked.next, 80, 1100).direction, 0);
  assert.equal(reelWheelStep(blocked.next, 80, 1500).direction, 1);
});

function wheelTrace(samples) {
  let state = createReelWheel();
  return samples.flatMap(([at, delta]) => {
    const result = reelWheelStep(state, delta, at);
    state = result.next;
    return result.direction ? [result.direction] : [];
  });
}

test('a second trackpad impulse during the momentum tail advances without waiting for silence', () => {
  assert.deepEqual(wheelTrace([
    [1000, 20], [1016, 40], [1032, 80], [1048, 60], [1064, 30], [1080, 12],
    [1096, 4], [1112, 2], [1128, 8], [1144, 20], [1160, 42],
    [1176, 28], [1192, 15], [1208, 5], [1224, 2],
  ]), [1, 1]);
});

test('separate short wheel bursts inside the slide animation are not discarded', () => {
  assert.deepEqual(wheelTrace([[1000, 100], [1120, 100], [1240, 100]]), [1, 1, 1]);
});

test('a gentle second impulse can level off rather than keep accelerating', () => {
  assert.deepEqual(wheelTrace([
    [1000, 80], [1016, 60], [1032, 30], [1048, 12], [1064, 4],
    [1080, 2], [1096, 15], [1112, 15], [1128, 15], [1144, 10], [1160, 4],
  ]), [1, 1]);
});

test('reversing the trackpad immediately changes direction without a quiet period', () => {
  assert.deepEqual(wheelTrace([[1000, 80], [1016, 60], [1032, -60], [1048, -30], [1064, -5]]), [1, -1]);
});

test('initial acceleration and an uneven decaying tail do not skip reels', () => {
  assert.deepEqual(wheelTrace([
    [1000, 10], [1016, 20], [1032, 40], [1048, 60], [1064, 90],
    [1080, 70], [1096, 40], [1112, 20], [1128, 12], [1144, 26],
    [1160, 11], [1176, 8], [1192, 5], [1208, 6], [1224, 4], [1240, 2],
  ]), [1]);
});

test('gentle trackpad swipes accumulate while tiny noise and zero events do not advance', () => {
  assert.deepEqual(wheelTrace([[1000, 5], [1016, 9], [1032, 12], [1048, 10], [1064, 4]]), [1]);
  assert.deepEqual(wheelTrace([[1000, 1], [1016, -1], [1032, 0], [1048, 2]]), []);
});

test('reel release accepts a deliberate drag or flick and restores incomplete gestures', () => {
  assert.equal(reelSwipeStep(-150, 600, 'vertical', 760), 1);
  assert.equal(reelSwipeStep(-65, 600, 'vertical', 852), 1);
  assert.equal(reelSwipeStep(-50, 600, 'vertical', 852), 1);
  assert.equal(reelSwipeStep(-50, 600, 'vertical', 568), 1);
  assert.equal(reelSwipeStep(150, 600, 'vertical', 760), -1);
  assert.equal(reelSwipeStep(-35, 45, 'vertical', 760), 1);
  assert.equal(reelSwipeStep(-35, 600, 'vertical', 760), 0);
  assert.equal(reelSwipeStep(-12, 15, 'vertical', 760), 0);
  assert.equal(reelSwipeStep(-250, 500, 'horizontal', 760), 0);
  assert.equal(reelSwipeStep(-250, 500, 'pending', 760), 0);
});

test('every catalog edition resolves to content, actions, comments, and a real author', () => {
  assert.equal(SCENARIOS.length, 304);
  assert.equal(catalogSize(), 3648);
  assert.equal(new Set(SCENARIOS.map(s => s.id)).size, SCENARIOS.length);
  for (const s of SCENARIOS) {
    assert.equal(s.variants.length, 11);
    assert.equal(new Set(s.variants).size, 11);
    assert.ok(['post', 'reel'].includes(s.mediaType), s.id);
    assert.ok(s.dmReply?.trim(), `${s.id} needs a reply to sharing this scene`);
  }
  for (let i = 0; i < catalogSize(); i++) {
    const p = post(postId(i));
    assert.ok(p.slides.every(s => typeof s === 'string' && s.trim()));
    assert.ok(p.author > 0 && p.author < 32);
    assert.ok(seededComments(p).length >= (p.author === ENTE_ID ? 3 : 4));
    assert.equal(p.type, p.mediaType);
    for (const name of ['like', 'comment', 'repost', 'share', 'save']) assert.ok(p.actions[name]);
    for (const c of seededComments(p)) {
      assert.ok(person(c.author).username);
      if (c.replyTo) assert.ok(seededComments(p).some(parent => parent.id === c.replyTo));
    }
  }
});

test('authored captions follow the selected take in feeds and repeating profile editions', () => {
  SCENARIOS.forEach((scenario, index) => {
    assert.equal(post(canonicalPostId(index)).caption, scenario.caption);
    scenario.variants.forEach((text, take) => {
      const p = post(canonicalPostId(index, take + 1));
      assert.equal(p.slides[0], text);
      assert.equal(p.caption, scenario.variantCaptions?.[take] ?? scenario.caption);
    });
    for (const key of Object.keys(scenario.variantCaptions ?? {})) {
      assert.ok(Number.isInteger(Number(key)) && Number(key) >= 0 && Number(key) < scenario.variants.length);
    }
  });
  const scenario = SCENARIOS.find(s => s.id === 'photo-dump');
  const eligible = SCENARIOS.slice(0, 160).filter(s => s.author === scenario.author);
  const position = eligible.indexOf(scenario), take = 5;
  for (const edition of [take + 1, take + 1 + scenario.variants.length]) {
    const p = post(`u-${scenario.author}-${position + edition * eligible.length}`);
    assert.equal(p.slides[0], scenario.variants[take]);
    assert.equal(p.caption, 'life lately');
  }
  const id = canonicalPostId(SCENARIOS.indexOf(scenario), take + 1);
  const own = { ...post(id), personal: true, caption: 'my own caption' };
  assert.equal(post(id, [own]).caption, 'my own caption');
});

test('alternate comment exchanges match their take while keeping reply anchors and personal comments', () => {
  const index = SCENARIOS.findIndex(s => s.id === 'family-comments');
  const base = post(canonicalPostId(index));
  const plans = post(canonicalPostId(index, 1));
  const ride = post(canonicalPostId(index, 2));
  assert.equal(base.comments[0], 'have you eaten today');
  assert.equal(plans.comments[0], 'are we doing lunch on sunday');
  assert.equal(ride.comments[0], 'can you pick me up later');
  for (let edition = 0; edition < 12; edition++) {
    const p = post(canonicalPostId(index, edition));
    const comments = seededComments(p);
    assert.equal(comments.length, 5);
    assert.equal(comments[0].id, `${p.id}-c-0`);
    assert.equal(comments[1].replyTo, comments[0].id);
    assert.equal(comments[1].author, p.author);
    assert.equal(comments[1].text, p.comments[1]);
  }
  const personal = { ...ride, personal: true, comments: ['my own conversation'] };
  assert.deepEqual(post(ride.id, [personal]).comments, ['my own conversation']);
});

test('ten hours of five-second scrolls loop stable identities without expanding the catalog', () => {
  const ids = new Set();
  for (let i = 0; i < 7200; i++) {
    const id = postId(i);
    ids.add(id);
    assert.deepEqual(post(id), post(postId(i % catalogSize())));
  }
  assert.equal(ids.size, catalogSize());
});

test('every reachable person has a working profile with distinct opening content', () => {
  for (let id = 0; id < PEOPLE_COUNT; id++) {
    const ids = profilePostIds(id);
    assert.equal(new Set(ids).size, ids.length);
    for (const pid of ids) assert.equal(post(pid).author, id);
    assert.ok(new Set(ids.slice(0, 12).map(pid => post(pid).slides[0])).size >= Math.min(5, ids.length));
  }
  assert.equal(post('broken'), undefined);
  assert.equal(post('u-999999-0'), undefined);
});

test('like, repost, follow and saved collection state is consistent and reversible', () => {
  const original = initialState();
  let s = reduce(original, { type: 'like', id: 'p-1' }, { type: 'repost', id: 'p-1' }, { type: 'follow', id: 10, value: true }, { type: 'save', id: 'p-1', collection: 'things to remember' });
  assert.equal(s.liked['p-1'], true);
  assert.equal(s.reposted['p-1'], '');
  assert.ok(s.collections.includes('things to remember'));
  assert.deepEqual(s.saved['p-1'], ['things to remember']);
  assert.ok(relationshipIds(0, 'following', s.following).includes(10));
  assert.ok(relationshipIds(10, 'followers', s.following).includes(0));
  s = reduce(s, { type: 'like', id: 'p-1' }, { type: 'repost', id: 'p-1' }, { type: 'save', id: 'p-1' });
  assert.equal(s.liked['p-1'], false);
  assert.equal(s.reposted['p-1'], undefined);
  assert.equal(s.saved['p-1'], undefined);
  assert.deepEqual(original.liked, {});
});

test('comments and replies remain in the visit, and deleting a parent removes its replies', () => {
  let s = reduce(initialState(), { type: 'comment', postId: 'p-1', comment: { id: 'own', author: 0, text: 'same', likes: 0 } }, { type: 'comment', postId: 'p-1', comment: { id: 'reply', author: 0, replyTo: 'own', text: 'again', likes: 0 } });
  assert.equal(s.comments['p-1'].length, 2);
  assert.equal(s.comments['p-1'][1].replyTo, 'own');
  s = reducer(s, { type: 'deleteComment', postId: 'p-1', id: 'own' });
  assert.deepEqual(s.comments['p-1'], []);
});

test('DM responses depend on shared content, arrive once, and unsend cancels a pending reply', () => {
  const share = { type: 'send', thread: '2', message: { id: 'sent', from: 0, postId: 'p-1', at: Date.now() } };
  let s = reducer(initialState(), share);
  assert.equal(s.pending[0].message.text, post('p-1').dmReply);
  const sent = s.messages['2'].length;
  s = reducer(s, { type: 'tick', now: Date.now() + 5000 });
  assert.equal(s.messages['2'].length, sent + 1);
  assert.equal(s.pending.length, 0);
  assert.equal(reducer(s, { type: 'tick', now: Date.now() + 6000 }), s);
  s = reducer(reducer(initialState(), share), { type: 'unsend', thread: '2', id: 'sent' });
  assert.equal(s.pending.length, 0);
  assert.ok(!s.messages['2'].some(m => m.id === 'sent'));
  const incoming = reducer(initialState(), { ...share, message: { ...share.message, from: 2 } });
  assert.equal(incoming.pending.length, 0);
});

test('every posting template produces matching scheduled comments and linked notices', () => {
  assert.equal(templates.length, 24);
  for (const [i, t] of templates.entries()) {
    const p = { ...post('p-0'), ...t, id: `personal-${i}`, author: 0, personal: true, type: 'post', createdAt: Date.now() };
    let s = reducer(initialState(), { type: 'publish', post: p });
    assert.equal(s.posts[0].id, p.id);
    assert.equal(s.draft, null);
    s = reducer(s, { type: 'tick', now: Date.now() + 30000 });
    assert.deepEqual(s.comments[p.id].map(c => c.text), t.comments);
    assert.equal(s.notices.filter(n => n.postId === p.id).length, 3);
    for (const n of s.notices.filter(n => n.postId === p.id)) assert.ok(s.comments[p.id].some(c => c.id === n.commentId));
    s = reducer(s, { type: 'deletePost', id: p.id });
    assert.equal(post(p.id, s.posts), undefined);
    assert.ok(!s.pending.some(e => e.postId === p.id));
    assert.ok(!s.notices.some(n => n.postId === p.id));
  }
});

test('stories gain viewers, keep votes and can link back to the shared post', () => {
  let s = reducer(initialState(), { type: 'publish', story: { id: 'new-story', author: 0, slides: ['hello'], postId: 'p-1', createdAt: Date.now() } });
  s = reduce(s, { type: 'vote', id: 's-1', vote: 1 }, { type: 'tick', now: Date.now() + 60000 });
  assert.equal(s.storyViewers['new-story'].length, 8);
  assert.equal(s.storyVotes['s-1'], 1);
  assert.equal(s.stories.at(-1).postId, 'p-1');
  assert.equal(new Set([0, 1, 2].map(i => highlightStory(1, i).slides[0])).size, 3);
  assert.ok(!s.storyViewers['s-0'].includes(6));
});

test('tagged grids point to posts that actually identify the tagged person', () => {
  for (let author = 0; author < 32; author++) {
    for (const id of taggedPostIds(author)) assert.ok(taggedPeople(post(id)).includes(author));
  }
});



test('removing a follower updates both sides of the relationship', () => {
  let s = initialState();
  const id = relationshipIds(0, 'followers', s.following, s.followers)[0];
  assert.ok(relationshipIds(id, 'following', s.following, s.followers).includes(0));
  s = reducer(s, { type: 'removeFollower', id });
  assert.ok(!relationshipIds(0, 'followers', s.following, s.followers).includes(id));
  assert.ok(!relationshipIds(id, 'following', s.following, s.followers).includes(0));
});

test('message edits, reactions and attachments stay in the visit; simulated calls do not trigger a text reply', () => {
  let s = reducer(initialState(), { type: 'send', thread: '2', message: { id: 'editable', from: 0, text: 'saturday?', at: Date.now() } });
  s = reducer(s, { type: 'editMessage', thread: '2', id: 'editable', text: ' sunday? ' });
  assert.equal(s.messages['2'].at(-1).text, 'sunday?');
  assert.equal(s.messages['2'].at(-1).edited, true);
  s = reducer(s, { type: 'react', thread: '2', id: 'editable', reaction: '❤️' });
  assert.equal(s.messages['2'].at(-1).reaction, '❤️');
  const attachment = { kind: 'photo', text: 'the same coffee again' };
  s = reducer(s, { type: 'send', thread: '2', message: { id: 'photo', from: 0, attachment, at: Date.now() } });
  assert.deepEqual(s.messages['2'].at(-1).attachment, attachment);
  const pending = s.pending.length;
  s = reducer(s, { type: 'send', thread: '2', message: { id: 'call', from: 0, call: 'video', callResult: 'Cancelled', at: Date.now() } });
  assert.equal(s.pending.length, pending);
  assert.equal(s.messages['2'].at(-1).callResult, 'Cancelled');
});

test('published tags and locations stay attached, and deleting a post removes its related state', () => {
  const p = { ...post('p-0'), id: 'personal-tagged', author: 0, personal: true, tagged: [1, 3], location: 'The same coffee place', createdAt: Date.now() };
  let s = reduce(initialState(), { type: 'publish', post: p }, { type: 'like', id: p.id }, { type: 'save', id: p.id }, { type: 'repost', id: p.id });
  assert.deepEqual(taggedPeople(post(p.id, s.posts)), [1, 3]);
  assert.equal(post(p.id, s.posts).location, p.location);
  s = reducer(s, { type: 'deletePost', id: p.id });
  for (const key of ['liked', 'saved', 'reposted', 'comments']) assert.equal(s[key][p.id], undefined);
  assert.ok(!s.pending.some(event => event.postId === p.id));
});


test('highlights preserve archived story content and unique viewers within a visit', () => {
  let s = initialState();
  const first = { id: 'story-a', author: 0, slides: ['coffee again'], createdAt: Date.now() - 90000000 };
  const second = { id: 'story-b', author: 0, slides: ['same table'], createdAt: Date.now() };
  s = reduce(s, { type: 'publish', story: first }, { type: 'publish', story: second });
  s.storyViewers[first.id] = [1, 2]; s.storyViewers[second.id] = [2, 3];
  const highlight = { id: 'highlight-test', name: 'coffee', author: 0, slides: [...first.slides, ...second.slides], sourceIds: [first.id, second.id] };
  s = reducer(s, { type: 'highlight', highlight });
  assert.deepEqual(s.storyViewers[highlight.id], [1, 2, 3]);
  s = reducer(s, { type: 'deletePost', id: first.id });
  assert.deepEqual(s.highlights[0].slides, ['coffee again', 'same table']);
  s = reducer(s, { type: 'highlight', highlight: { ...highlight, name: 'same coffee' } });
  assert.equal(s.highlights.length, 1);
  assert.equal(s.highlights[0].name, 'same coffee');
  s = reducer(s, { type: 'removeHighlight', id: highlight.id });
  assert.equal(s.highlights.length, 0);
  assert.ok(s.stories.some(story => story.id === second.id));
});


test('creating an existing collection keeps the selected post saved without duplicates', () => {
  let s = initialState();
  const name = 'outfits i own none of';
  assert.ok(s.saved['p-0'].includes(name));
  s = reduce(s, { type: 'collection', name }, { type: 'save', id: 'p-0', collection: name, value: true });
  s = reducer(s, { type: 'save', id: 'p-0', collection: name, value: true });
  assert.deepEqual(s.saved['p-0'], [name]);
  assert.equal(s.collections.filter(c => c === name).length, 1);
  s = reducer(s, { type: 'save', id: 'p-0', collection: name });
  assert.equal(s.saved['p-0'], undefined);
});


test('audio pages include profile-only reels, catalog variants, and the user’s published reels', () => {
  for (const author of [0, 1, 4, 31, 513, 1199]) {
    const reel = profilePostIds(author).map(id => post(id)).find(p => p.type === 'reel');
    const ids = audioPostIds(reel.audio, author);
    assert.ok(ids.includes(reel.id));
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) { const p = post(id); assert.equal(p.author, author); assert.equal(p.type, 'reel'); assert.equal(p.audio, reel.audio); }
  }
  const edition = post('p-161');
  assert.ok(audioPostIds(edition.audio, edition.author).includes(edition.id));
  const personal = { ...edition, id: 'mine', author: 0, personal: true, audio: 'my track' };
  assert.deepEqual(audioPostIds('my track', 0, [personal]), ['mine']);
  const photo = { ...personal, id: 'my-photo', type: 'post' };
  assert.deepEqual(audioPostIds('my track', 0, [personal, photo]), ['mine', 'my-photo']);
  assert.ok(!audioPostIds('original audio', 0, [{ ...photo, audio: 'original audio' }]).includes(photo.id));
});

test('collection names cannot shadow built-in saved and liked views', () => {
  const s = initialState();
  for (const name of ['All posts', 'Liked posts', '  ALL POSTS  ']) assert.equal(reducer(s, { type: 'collection', name }), s);
});

test('malformed account numbers resolve to a valid person without throwing', () => {
  for (const id of [NaN, Infinity, -1, 1.5, 999999]) {
    const p = person(id); assert.ok(Number.isInteger(p.id)); assert.ok(p.username); assert.ok(p.color);
  }
});


test('reusing audio keeps its creator and appears on their audio page during the visit', () => {
  const p = { ...post('u-513-1'), id: 'used-audio', author: 0, personal: true, audioAuthor: 513 };
  let s = reducer(initialState(), { type: 'publish', post: p });
  assert.equal(s.posts[0].audioAuthor, 513);
  assert.ok(audioPostIds(p.audio, 513, s.posts).includes(p.id));
  assert.ok(!audioPostIds(p.audio, 0, s.posts).includes(p.id));
});


test('action labels and scripted comments never reference missing slides', () => {
  for (let i = 0; i < catalogSize(); i++) {
    const p = post(postId(i));
    for (const text of [...Object.values(p.actions), ...p.comments]) {
      for (const match of text.matchAll(/slide\s+(\d+)/gi)) assert.ok(Number(match[1]) <= p.slides.length, `${p.id}: ${text}`);
    }
  }
  const edited = postCopy({ ...post('p-0'), actions: { ...post('p-0').actions, share: 'slide 3' }, slides: ['only this photo'] });
  assert.equal(edited.actions.share, 'this one');
});


test('keyboard layouts handle both Safari panning and Android content resizing', () => {
  const base = { layoutHeight: 844, visualHeight: 844, restingHeight: 844, offsetTop: 0, focused: true, wasOpen: false };
  assert.deepEqual(viewportLayout(base), { height: 844, top: 0, keyboardOpen: false });
  assert.deepEqual(viewportLayout({ ...base, visualHeight: 420, offsetTop: 76 }), { height: 420, top: 76, keyboardOpen: true });
  assert.deepEqual(viewportLayout({ ...base, layoutHeight: 420, visualHeight: 420 }), { height: 420, top: 0, keyboardOpen: true });
  assert.equal(viewportLayout({ ...base, visualHeight: 790 }).keyboardOpen, false, 'browser chrome alone is not a keyboard');
  assert.equal(viewportLayout({ ...base, visualHeight: 420, focused: false, wasOpen: true }).keyboardOpen, true, 'stay compact during keyboard dismissal');
  assert.equal(viewportLayout({ ...base, focused: false, wasOpen: true }).keyboardOpen, false, 'reset when the keyboard finishes closing');
  assert.equal(viewportLayout({ ...base, restingHeight: 390, layoutHeight: 390, visualHeight: 240 }).keyboardOpen, true, 'landscape keyboards still count');
});

test('message gestures lock their direction and ignore small long-press jitter', () => {
  let axis = gestureAxis(4, 3, 'pending');
  assert.equal(axis, 'pending');
  axis = gestureAxis(3, 16, axis);
  assert.equal(axis, 'vertical');
  assert.equal(gestureAxis(80, 20, axis), 'vertical', 'scrolling must never become a reply');
  assert.equal(gestureAxis(60, 8, 'pending'), 'horizontal');
  assert.equal(gestureAxis(12, 13, 'pending'), 'vertical', 'diagonal gestures favor scrolling');
});

test('sheet gestures expand, collapse, dismiss, or settle without an intermediate stuck state', () => {
  assert.equal(sheetRelease(-80, 200, false, true), 'expand');
  assert.equal(sheetRelease(-80, 200, false, false), 'restore');
  assert.equal(sheetRelease(100, 500, true, true), 'collapse');
  assert.equal(sheetRelease(100, 500, false, true), 'close');
  assert.equal(sheetRelease(30, 30, false, true), 'close');
  assert.equal(sheetRelease(30, 300, false, true), 'restore');
  assert.equal(sheetRelease(5, 1, false, true), 'restore');
});


test('sheet content touch events do not cancel handle pointer gestures or leave a reversed pull stuck', () => {
  const point = { x: 100, y: 140, count: 1, cancelable: true };
  assert.equal(moveSheetTouch(null, point).kind, 'ignore', 'bubbled handle events must leave the pointer gesture alone');
  const start = { x: 100, y: 100, axis: 'pending' };
  assert.equal(moveSheetTouch(start, { ...point, y: 104 }).kind, 'pending', 'small finger motion is not a pull');
  const pull = moveSheetTouch(start, point);
  assert.equal(pull.kind, 'drag');
  assert.equal(pull.delta, 40);
  assert.equal(moveSheetTouch({ ...start, axis: pull.axis }, { ...point, y: 80 }).kind, 'cancel', 'reversing past the start must settle the sheet');
  assert.equal(moveSheetTouch(start, { ...point, x: 180, y: 105 }).kind, 'cancel', 'horizontal content gestures are not sheet drags');
  assert.equal(moveSheetTouch(start, { ...point, count: 2 }).kind, 'cancel', 'a second finger cancels the content pull');
  assert.equal(moveSheetTouch(start, { ...point, cancelable: false }).kind, 'cancel', 'browser-owned scrolling must not leave a drag active');
});

test('catalog additions preserve old links and mix new situations into the first feed page', () => {
  for (let i = 0; i < 1920; i++) {
    const p = post(`p-${i}`), original = SCENARIOS[i % 160];
    assert.equal(p.author, original.author);
    assert.equal(p.variant, Math.floor(i / 160));
    assert.equal(p.slides[0], i < 160 ? original.slides[0] : original.variants[Math.floor(i / 160) - 1]);
  }
  const ordered = catalogPostIds();
  assert.equal(new Set(ordered).size, catalogSize() + 1);
  assert.deepEqual(new Set(ordered), new Set([ENTE_INTRO_ID, ...Array.from({ length: catalogSize() }, (_, i) => postId(i))]));
  assert.ok(ordered.slice(0, 10).some(id => Number(id.slice(2)) >= 1920));
  for (const [i, scenario] of SCENARIOS.entries()) {
    for (let edition = 0; edition < 12; edition++) {
      const p = post(canonicalPostId(i, edition));
      assert.equal(p.author, scenario.author);
      assert.equal(p.slides[0], edition ? scenario.variants[edition - 1] : scenario.slides[0]);
      if (!edition) assert.ok(profilePostIds(p.author).includes(p.id));
      if (p.type === 'reel') assert.ok(audioPostIds(p.audio, p.author).includes(p.id));
    }
  }
});

test('each format has original posting choices separate from the browsing catalog', () => {
  const normalize = value => value.trim().toLowerCase().replace(/[\s\p{P}]+/gu, ' ');
  const catalog = new Set(SCENARIOS.flatMap(s => [...s.slides, ...s.variants]).map(normalize));
  const choices = new Set();
  assert.equal(new Set(templates.map(t => t.id)).size, templates.length);
  for (const t of templates) {
    for (const slide of t.slides) {
      assert.ok(!catalog.has(normalize(slide)), `${t.id} repeats catalog media`);
      assert.ok(!choices.has(normalize(slide)), `${t.id} repeats another choice`);
      choices.add(normalize(slide));
    }
    assert.ok(t.comments.every(comment => comment.trim()));
    assert.equal(t.comments.length, 3);
    assert.equal(Object.values(t.actions).filter(Boolean).length, 5);
  }
  for (const type of ['post', 'reel', 'story']) {
    assert.equal(templates.filter(t => t.type === type).length, 8);
    const draft = draftForType(type), t = templates[draft.template];
    assert.equal(t.type, type);
    assert.equal(draft.templateId, t.id);
    assert.deepEqual(draft.slides, t.slides);
    assert.notEqual(draft.slides, t.slides);
    assert.equal(draft.caption, t.caption);
  }
  assert.ok(templates.some(t => t.name === 'Thirst trap'));
  assert.ok(templates.some(t => t.name === 'Felt cute'));
});

test('home and reels mix creators, including between editions and at the loop boundary', () => {
  const catalog = catalogPostIds();
  for (const ids of [catalog, catalog.filter(id => post(id).type === 'reel'), reelPostIds()]) {
    for (let i = 0; i < ids.length; i++) {
      const previous = ids[(i + ids.length - 1) % ids.length];
      assert.notEqual(post(ids[i]).author, post(previous).author, `${previous} and ${ids[i]} repeat the same creator`);
    }
  }
});

test('alternate takes stay apart in Home and Reels, including the catalog wrap', () => {
  const families = new Map(SCENARIOS.flatMap((scenario, index) =>
    Array.from({ length: 12 }, (_, edition) => [canonicalPostId(index, edition), scenario.id])));
  const catalog = catalogPostIds();
  for (const [ids, distance] of [[catalog, 18], [catalog.filter(id => post(id).type === 'reel'), 10], [reelPostIds(), 10]]) {
    for (let i = 0; i < ids.length; i++) {
      for (let back = 1; back <= distance; back++) {
        const previous = ids[(i - back + ids.length) % ids.length];
        assert.notEqual(families.get(ids[i]), families.get(previous), `${previous} and ${ids[i]} repeat a situation within ${back} swipes`);
      }
    }
  }
});

test('ads stay mixed through Home and Reels, including edition and loop boundaries', () => {
  const catalog = catalogPostIds();
  assert.equal(new Set(catalog).size, catalogSize() + 1, 'spacing must not duplicate or drop posts');
  for (const [ids, minimum, spread, openingPosition] of [[catalog, 8, 2, 3], [catalog.filter(id => post(id).type === 'reel'), 6, 2, 0], [reelPostIds(), 6, 2, 8]]) {
    const positions = ids.flatMap((id, i) => post(id).isAd ? [i] : []);
    // More ordinary content lowers ad density; cap gaps relative to that density.
    const maximum = Math.ceil(ids.length / positions.length * spread);
    assert.equal(positions[0], openingPosition, 'the edited openings keep their intended ad position');
    for (let i = 0; i < positions.length; i++) {
      const previous = positions[(i + positions.length - 1) % positions.length];
      const between = (positions[i] - previous + ids.length) % ids.length - 1;
      assert.ok(between >= minimum, `${ids[previous]} and ${ids[positions[i]]} leave only ${between} ordinary items`);
      assert.ok(between <= maximum, `ads disappear for ${between} items before ${ids[positions[i]]}`);
    }
  }
  for (let edition = 0; edition < 12; edition++) {
    const ids = new Set(catalog.slice(1 + edition * SCENARIOS.length, 1 + (edition + 1) * SCENARIOS.length));
    SCENARIOS.forEach((scenario, index) => {
      if (scenario.isAd) assert.ok(ids.has(canonicalPostId(index, edition)), `${scenario.id} is missing from edition ${edition}`);
    });
  }
});

test('sharing new situations uses their own DM reply and preserves older comment anchors', () => {
  const p = post(canonicalPostId(SCENARIOS.findIndex(s => s.id === 'shirtless-caption')));
  let s = reducer(initialState(), { type: 'send', thread: '2', message: { id: 'new-situation-share', from: 0, postId: p.id, at: Date.now() } });
  s = reducer(s, { type: 'tick', now: Date.now() + 30000 });
  assert.ok(s.messages['2'].some(m => m.from === 2 && m.text === p.dmReply));
  for (const id of ['p-0', 'p-2', 'p-3', 'p-4', 'p-5']) assert.ok(seededComments(post(id)).some(c => c.id === `${id}-c-5`));
});

test('inbox folder moves stay in the visit without changing messages or unread state', () => {
  const before = initialState();
  const moved = reducer(before, { type: 'threadFolder', thread: '2', folder: 'general' });
  assert.equal(moved.threadFolders['2'], 'general');
  assert.deepEqual(moved.messages, before.messages);
  assert.deepEqual(moved.readThreads, before.readThreads);
  assert.equal(reducer(moved, { type: 'threadFolder', thread: '2', folder: 'primary' }).threadFolders['2'], 'primary');
});

test('editing a profile keeps its banner and removing a banner keeps the profile', () => {
  const changed = reduce(initialState(), { type: 'banner', text: '  Chicago  ' }, { type: 'profile', name: 'Avery J', bio: 'hi' });
  assert.deepEqual(changed.profile, { name: 'Avery J', bio: 'hi', banner: 'Chicago' });
  assert.deepEqual(reducer(changed, { type: 'banner', text: '' }).profile, { name: 'Avery J', bio: 'hi', banner: '' });
});

test('the visual catalog expansion preserves all previously released added post IDs', () => {
  for (let i = 1920; i < 2196; i++) {
    const scenario = SCENARIOS[160 + (i - 1920) % 23];
    const variant = Math.floor((i - 1920) / 23);
    const p = post(`p-${i}`);
    assert.equal(p.author, scenario.author);
    assert.equal(p.variant, variant);
    assert.equal(p.slides[0], variant ? scenario.variants[variant - 1] : scenario.slides[0]);
  }
  for (let i = 183; i < SCENARIOS.length; i++) {
    assert.ok(SCENARIOS[i].dmReply, `${SCENARIOS[i].id} needs its own share reply`);
    const p = post(canonicalPostId(i));
    assert.ok(Number(p.id.slice(2)) >= 2196);
  }
});

test('content expansions preserve the third through seventh released blocks of saves and comment anchors', () => {
  for (let i = 2196; i < 2928; i++) {
    const start = i < 2412 ? 2196 : i < 2652 ? 2412 : i < 2796 ? 2652 : i < 2808 ? 2796 : 2808;
    const count = i < 2412 ? 18 : i < 2652 ? 20 : i < 2796 ? 12 : i < 2808 ? 1 : 10;
    const offset = i < 2412 ? 183 : i < 2652 ? 201 : i < 2796 ? 221 : i < 2808 ? 233 : 234;
    const scenario = SCENARIOS[offset + (i - start) % count];
    const variant = Math.floor((i - start) / count);
    const p = post(`p-${i}`);
    assert.equal(p.author, scenario.author);
    assert.equal(p.variant, variant);
    assert.equal(p.slides[0], variant ? scenario.variants[variant - 1] : scenario.slides[0]);
    assert.ok(seededComments(p).some(c => c.id === `${p.id}-c-0`));
  }
  assert.ok(catalogPostIds().slice(0, 10).some(id => Number(id.slice(2)) >= 2412));
});

test('authored formats stay consistent in every edition and every reachable creator has reels', () => {
  for (let author = 0; author < PEOPLE_COUNT; author++) {
    const posts = profilePostIds(author).map(id => post(id));
    assert.ok(posts.some(p => p.type === 'reel'), `creator ${author} has no reels`);
    for (const p of posts) assert.equal(p.type, p.mediaType);
  }
});

test('custom text stops receiving specific template comments, actions and DM reactions', () => {
  for (const template of templates) {
    const original = publishingCopy(template, template.slides.map(s => ` ${s} `));
    assert.deepEqual(original.comments, template.comments);
    assert.deepEqual(original.actions, template.actions);
    assert.equal(original.dmReply, template.dmReply);
    const custom = publishingCopy(template, ['my own completely different update']);
    assert.deepEqual(custom.comments, ['love this', 'nice one', 'glad you posted']);
    assert.equal(custom.actions.comment, 'leave a comment');
    assert.equal(custom.dmReply, 'thanks for sending this');
    const p = { ...post('p-0'), ...custom, id: `custom-${template.id}`, slides: ['my own completely different update'], personal: true, author: 0 };
    let s = reducer(initialState(), { type: 'publish', post: p });
    s = reducer(s, { type: 'tick', now: Date.now() + 30000 });
    assert.deepEqual(s.comments[p.id].map(c => c.text), custom.comments);
  }
});

test('story answers depend on the author, slide and question, not any story-shaped message', () => {
  const s = initialState();
  const question = { id: 'story-reply-test', from: 0, text: "what's his name?", storyReply: true, storyId: 's-3', storySlide: 0, storyText: story(3).slides[0], at: Date.now() };
  assert.equal(scriptedReply(s, '3', question), 'walter!');
  assert.equal(scriptedReply(s, '23', { ...question, storyId: 's-23', storyText: story(23).slides[0] }), 'ollie!');
  assert.equal(scriptedReply(s, '1', { ...question, storyText: story(1).slides[0] }), undefined);
  assert.equal(scriptedReply(s, '2', { ...question, storyReply: false }), undefined);
  assert.equal(scriptedReply(s, '3', { ...question, text: 'i lost my job today' }), undefined);
  const hair = { ...question, storyId: 's-1', storyText: story(1).slides[1], storySlide: 1, text: "when's your appointment?" };
  assert.match(scriptedReply(s, '1', hair), /thursday/);
  assert.equal(reducer(s, { type: 'send', thread: '1', message: hair }).messages['1'].at(-1).storySlide, 1);
  for (const author of STORY_AUTHORS) assert.ok(story(author).slides.every(line => line && line !== 'that’s all for now'));
  const privateReply = { ...question, storyId: 's-9', storyText: story(9).slides[0], text: 'did they see it?' };
  assert.equal(scriptedReply(s, '9', privateReply), 'not yet, i keep checking');
  assert.equal(scriptedReply(s, '9', { ...privateReply, storyText: story(2).slides[0] }), undefined);
  const outfit = { ...question, storyId: 's-15', storyText: story(15).slides[0], text: 'where is your coat from?' };
  assert.equal(scriptedReply(s, '15', outfit), "it's mia's, i borrowed it");
  assert.equal(scriptedReply(s, '15', { ...outfit, storySlide: 1, storyText: story(15).slides[1] }), undefined);
  const reservation = { ...question, storyId: 's-2', storyText: story(2).slides[0], text: 'what time?' };
  assert.equal(scriptedReply(s, '2', reservation), 'we booked for 7');
  assert.equal(scriptedReply(s, '2', { ...reservation, storyId: 's-3', storyText: story(3).slides[0], storyReply: false }), undefined);
});

test('story tray groups all unwatched updates first and moves completed accounts to the seen group', () => {
  const s = initialState();
  assert.deepEqual(STORY_AUTHORS.slice(0, 2), [1, 6]);
  assert.equal(story(1).slides[0], 'me asking about bangs with the appointment already booked');
  assert.equal(story(6).slides[0], 'the song i hope they take personally');
  assert.equal(story(6).slides[1], 'a second song because they watched the first one without replying');
  assert.equal(story(9).slides[0], 'a selfie posted to close friends right after i added my crush');
  assert.ok(!s.storyViewers['s-0'].includes(6), 'the person Avery posted for has not seen their story');
  const opening = storyAuthorIds(s.storySeen);
  assert.deepEqual(opening.slice(0, 5), [1, 6, 9, 7, 29]);
  const rings = opening.map(author => s.storySeen[`s-${author}`] ? 'seen' : story(author).closeFriends ? 'green' : 'rainbow');
  assert.deepEqual(rings.slice(0, 5), ['rainbow', 'rainbow', 'green', 'rainbow', 'rainbow']);
  assert.ok(rings.slice(5).every(ring => ring === 'seen'));
  assert.equal(rings.filter(ring => ring === 'green').length, 1);
  assert.equal(rings.filter(ring => ring === 'rainbow').length, 4);
  const viewed = reduce(s, { type: 'storySeen', id: 's-1', value: true }, { type: 'storySeen', id: 's-9', value: true });
  const updated = storyAuthorIds(viewed.storySeen);
  assert.deepEqual(updated.slice(0, 3), [6, 7, 29]);
  assert.ok(updated.slice(3).every(id => viewed.storySeen[`s-${id}`]));
  assert.equal(new Set(updated).size, STORY_AUTHORS.length);
  assert.deepEqual(opening.slice(0, 5), [1, 6, 9, 7, 29], 'a captured viewer order is not mutated by tray changes');
  assert.equal(viewed.storySeen['s-1'], true);
  assert.deepEqual(storyAuthorIds(initialState().storySeen), opening);
  const allSeen = Object.fromEntries(STORY_AUTHORS.map(id => [`s-${id}`, true]));
  assert.deepEqual(storyAuthorIds(allSeen), STORY_AUTHORS);
  assert.deepEqual(storyAuthorIds({}), STORY_AUTHORS);
});

test('unknown text is seen without a canned joke, including negative emoji and substring traps', () => {
  for (const text of ['they never replied', 'i am not okay ❤️', 'i lost my job today', 'where did my keys go?', 'no thanks', 'this is upsetting', 'haha no']) {
    let s = reducer(initialState(), { type: 'send', thread: '2', message: { id: 'unknown', from: 0, text, at: Date.now() } });
    assert.equal(s.pending[0].kind, 'read', text);
    const length = s.messages['2'].length;
    s = reducer(s, { type: 'tick', now: Date.now() + 4000 });
    assert.equal(s.messages['2'].length, length);
    assert.equal(s.messages['2'].at(-1).seen, true);
  }
  assert.equal(scriptedReply(initialState(), '2', { id: 'hello', from: 0, text: 'hey!', at: 0 }), 'hey!');
});

test('private attachment responses fit their own content and do not reuse the post picker', () => {
  for (const [kind, choices] of [['photo', DM_PHOTOS], ['voice', DM_VOICES]]) {
    for (const choice of choices) {
      const message = { id: 'media', from: 0, at: 0, attachment: { kind, text: choice.text } };
      assert.equal(scriptedReply(initialState(), '2', message), choice.reply);
      assert.equal(scriptedReply(initialState(), '2', { ...message, text: 'i am having a terrible day' }), undefined);
      assert.ok(!templates.some(t => t.slides.includes(choice.text)));
    }
  }
  assert.equal(scriptedReply(initialState(), '2', { id: 'old-photo', from: 0, attachment: { kind: 'photo', text: 'my own photo' }, at: 0 }), undefined);
});

test('edits and rapid follow-ups cannot leave stale simulated answers queued', () => {
  const message = { id: 'changing', from: 0, text: 'hey', at: Date.now() };
  let s = reducer(initialState(), { type: 'send', thread: '2', message });
  assert.equal(s.pending[0].kind, 'message');
  s = reducer(s, { type: 'editMessage', thread: '2', id: message.id, text: 'i am upset' });
  assert.equal(s.pending[0].kind, 'read');
  s = reducer(s, { type: 'send', thread: '2', message: { ...message, id: 'next', text: 'thanks' } });
  assert.equal(s.pending.filter(p => p.kind === 'message').length, 1);
  s = reducer(s, { type: 'send', thread: '2', message: { ...message, id: 'follow-up', text: 'actually never mind' } });
  assert.equal(s.pending.filter(p => p.kind === 'message').length, 0);
  s = reducer(s, { type: 'editMessage', thread: '2', id: 'next', text: 'thank you' });
  assert.equal(s.pending.filter(p => p.kind === 'message').length, 0, 'editing an older message must not revive a superseded reply');
  s = reducer(s, { type: 'unsend', thread: '2', id: 'follow-up' });
  assert.ok(!s.pending.some(p => p.sourceId === 'follow-up'));
  s = reducer(s, { type: 'tick', now: Date.now() + 5000 });
  assert.equal(s.messages['2'].at(-1).id, 'next');
  assert.equal(s.messages['2'].at(-1).seen, true);
});

test('story shares, story replies, notes and quoted media keep the right labels and context', () => {
  const shared = { id: 'share-1', from: 0, storyId: 's-1', storySlide: 1, storyText: story(1).slides[1], storyReply: false, at: 0 };
  assert.equal(messagePreview(shared), 'Shared a story');
  assert.equal(messagePreview({ ...shared, storyReply: true }), 'Replied to a story');
  assert.equal(isStoryReply({ ...shared, id: 'story-reply-old', storyReply: undefined }), true);
  assert.equal(messagePreview({ id: 'photo', from: 0, at: 0, attachment: { kind: 'photo', text: 'photo' } }), 'Photo');
  assert.equal(messagePreview({ id: 'voice', from: 0, at: 0, attachment: { kind: 'voice', text: 'hello' } }), 'Voice message');
  assert.equal(messagePreview({ id: 'reel', from: 0, at: 0, postId: 'p-1' }), 'Shared a reel');
  assert.equal(messagePreview({ id: 'post', from: 0, at: 0, postId: 'p-0' }), 'Shared a post');
  const note = { id: 'note', from: 0, at: 0, noteText: FRIEND_NOTES[2], text: 'what time?' };
  assert.equal(scriptedReply(initialState(), '2', note), 'around 7?');
  assert.equal(scriptedReply(initialState(), '2', { ...note, text: 'where?' }), "we haven't picked a place yet");
  assert.equal(scriptedReply(initialState(), '3', note), undefined);
  assert.equal(scriptedReply(initialState(), '6', { ...note, noteText: FRIEND_NOTES[6], text: 'my day was awful' }), undefined);
  assert.equal(reducer(initialState(), { type: 'send', thread: '2', message: note }).messages['2'].at(-1).noteText, FRIEND_NOTES[2]);
});

test('share replies respect the creator, message context and earlier reactions', () => {
  for (let index = 276; index < SCENARIOS.length; index++) {
    const p = post(canonicalPostId(index));
    const message = { id: `share-${index}`, from: 0, postId: p.id, at: 0 };
    assert.equal(scriptedReply(initialState(), String(p.author), message), undefined, 'creators should not talk about their own post as a stranger');
    assert.equal(scriptedReply(initialState(), '2', { ...message, text: 'can you call me? something happened' }), undefined);
    let s = reducer(initialState(), { type: 'send', thread: '2', message });
    s = reducer(s, { type: 'tick', now: Date.now() + 5000 });
    // A conversation in between must not reset the same-family response guard.
    s = reducer(s, { type: 'send', thread: '2', message: { id: 'thanks-between', from: 0, text: 'thanks', at: 0 } });
    s = reducer(s, { type: 'tick', now: Date.now() + 5000 });
    s = reducer(s, { type: 'send', thread: '2', message: { ...message, id: `again-${index}`, postId: canonicalPostId(index, 1) } });
    assert.equal(s.pending.at(-1).kind, 'read', p.id);
    assert.equal(s.pending.at(-1).message, undefined);
  }
  const julesPost = { id: 'jules-share', from: 0, postId: 'p-3', at: 0 };
  const group = reducer(initialState(), { type: 'send', thread: 'weekend', message: julesPost });
  assert.equal(group.pending[0].actor, 2);
  assert.equal(group.pending[0].kind, 'read', 'the chosen group responder authored this post');
  const replyToSam = { ...julesPost, replyTo: 'w3' };
  const otherGroup = reducer(initialState(), { type: 'send', thread: 'weekend', message: replyToSam });
  assert.equal(otherGroup.pending[0].actor, 3);
  assert.equal(otherGroup.pending[0].message.text, post('p-3').dmReply);
  assert.equal(scriptedReply(initialState(), '2', { ...julesPost, postId: 'p-3312', text: 'what time?' }), undefined, 'a question attached to a podcast must not trigger weekend plans');
  assert.equal(scriptedReply(initialState(), '2', { id: 'quote', from: 0, replyTo: 'j3', text: 'what time?', at: 0 }), undefined);
});

test('notification destinations follow explicit links and seeded claims point to real events', () => {
  const s = initialState();
  const tag = s.notices.find(n => n.id === 'n3');
  assert.equal(tag.actor, post(tag.postId).author);
  assert.ok(taggedPeople(post(tag.postId)).includes(0));
  assert.equal(tag.commentId, undefined);
  const dm = s.notices.find(n => n.id === 'n2');
  assert.equal(noticeDestination(dm).page, 'thread');
  assert.ok(s.messages[dm.threadId].some(m => m.from === dm.actor && m.postId && post(m.postId).type === 'reel'));
  assert.ok(relationshipIds(0, 'followers', s.following, s.followers).includes(s.notices.find(n => n.id === 'n4').actor));
  assert.deepEqual(noticeDestination({ id: 'localized', actor: 2, threadId: '2', text: 'sent a photo', at: 0 }), { page: 'thread', id: '2' });
  assert.equal(noticeDestination({ id: 'story', actor: 1, storyId: 's-0', text: 'liked your story', at: 0 }).modal.id, 's-0');
});



test('the curated openings lead with recognizable behavior and different content on each surface', () => {
  const home = catalogPostIds().slice(0, 9).map(id => post(id));
  const reels = reelPostIds().slice(0, 9).map(id => post(id));
  assert.deepEqual(home.map(p => p.scenarioId), [
    'ente-intro', 'photo-dump', 'self-made-family-house', 'headphones-ad-listening',
    'forgotten-reel', 'ai-vacation', 'dog-and-stick', 'correction-bait', 'paid-closeness',
  ]);
  assert.deepEqual(reels.map(p => p.scenarioId), [
    'forgotten-reel', 'shirt-off-weather-report', 'fake-podcast', 'cat-box',
    'brand-trip-itinerary', 'ai-fruit-drama', 'morning-routine-timecode', 'manifestation-bait', 'headphones-ad-listening',
  ]);
  assert.equal(reels[0].slides[0], "another motivational reel you'll forget in 30 minutes");
  assert.equal(reels[1].actions.like, 'tell zuck i like this');
  assert.equal(reels[8].actions.comment, 'is befake listening to me?');
  assert.equal(reels[8].actions.like, 'tell zuck i like this');
  const later = reelPostIds().slice(10).map(id => post(id));
  for (const [action, copy] of [['like', 'tell zuck i like this'], ['comment', 'is befake listening to me?']]) {
    const matches = later.filter(p => p.actions[action] === copy);
    assert.ok(new Set(matches.map(p => p.scenarioId)).size >= 4, `${copy} needs varied later situations`);
    assert.ok(matches.some(p => p.variant === 0), `${copy} should recur before alternate takes`);
  }
  assert.notDeepEqual(home.map(p => p.id), reels.map(p => p.id));
  assert.equal(home.filter(p => p.isAd).length, 1);
  assert.ok(home[3].isAd);
  assert.ok(reels.slice(0, 8).every(p => !p.isAd));
  assert.ok(reels[8].isAd);
  for (const opening of [home, reels]) {
    for (const p of opening) {
      assert.ok(p.caption && p.dmReply);
      assert.equal(Object.values(p.actions).filter(Boolean).length, 5);
      assert.ok(seededComments(p).length >= (p.author === ENTE_ID ? 3 : 4));
    }
  }
});

test('thirst traps and new situations appear early, with coherent complete editions', () => {
  const opening = catalogPostIds().slice(0, 40).map(id => post(id));
  assert.ok(opening.filter(p => p.topic === 'thirst-traps').length >= 3);
  assert.ok(opening.some(p => p.topic === 'scrolling'));
  const additions = SCENARIOS.slice(244, 276);
  assert.equal(additions.filter(s => s.topic === 'thirst-traps').length, 8);
  for (const s of additions) {
    assert.ok(s.actions.save.length <= 24);
    assert.ok(s.comments.length >= 4 && s.comments.length <= 6);
    assert.ok(s.slides.every(line => line.length < 145));
  }
});

test('recurring premises remain spaced through both fixed sequences and their wrap', () => {
  for (const [ids, gap] of [[catalogPostIds(), 18], [reelPostIds(), 10]]) {
    const items = ids.map(id => post(id));
    items.forEach((p, i) => {
      const distance = p.cadence === 'forgettable' ? gap : p.cadence === 'thirst' ? 2 : 0;
      for (let back = 1; back <= distance; back++) {
        assert.notEqual(p.cadence, items[(i - back + items.length) % items.length].cadence, `${p.id} repeats ${p.cadence} within ${back} items`);
      }
    });
  }
});

test('playback never goes backwards on its first frame or skips after throttling', () => {
  const { advancePlayback } = require(join(directory, 'playback.js'));
  assert.equal(advancePlayback(0, -16, 6500), 0);
  assert.equal(advancePlayback(2500, -8, 6500), 2500);
  assert.equal(advancePlayback(0, 60000, 6500), 100);
  assert.equal(advancePlayback(6490, 20, 6500), 6500);
  assert.equal(advancePlayback(6490, 20, 6500, true), 10);
  assert.equal(advancePlayback(900, 0, 6500), 900);
});


test('Ente has two grid posts, a reel, a real tag and coherent session interactions', () => {
  assert.equal(person(ENTE_ID).username, 'ente');
  assert.equal(catalogPostIds()[0], ENTE_INTRO_ID);
  assert.equal(catalogPostIds().filter(id => post(id).author === ENTE_ID).length, 1);
  const profile = profilePostIds(ENTE_ID).map(id => post(id));
  assert.deepEqual(profile.filter(p => p.type === 'post').map(p => p.id), ENTE_POSTS.map(p => p.id));
  assert.equal(ENTE_POSTS.length, 2);
  assert.deepEqual(profile.filter(p => p.type === 'reel').map(p => p.id), [ENTE_REEL.id]);
  assert.deepEqual(taggedPostIds(ENTE_ID), [ENTE_TAGGED_POST.id]);
  assert.notEqual(ENTE_TAGGED_POST.author, ENTE_ID);
  assert.ok(taggedPeople(post(ENTE_TAGGED_POST.id)).includes(ENTE_ID));
  assert.ok(profilePostIds(ENTE_TAGGED_POST.author).includes(ENTE_TAGGED_POST.id));
  assert.ok(audioPostIds(ENTE_REEL.audio, ENTE_ID).includes(ENTE_REEL.id));
  assert.ok(ENTE_POSTS.every(p => p.pinned));
  assert.equal(post('ente-private'), undefined);
  assert.equal(post(`u-${ENTE_ID}-0`), undefined, 'no generated influencer posts for the brand');
  for (const p of ENTE_CONTENT) {
    assert.equal(post(p.id).author, p.author);
    const comments = seededComments(p);
    assert.equal(comments[1].author, p.author);
    assert.equal(comments[1].replyTo, comments[0].id);
    assert.equal(scriptedReply(initialState(), '2', { id: 'shared-brand', from: 0, at: 0, postId: p.id }), p.dmReply);
  }
  assert.deepEqual(seededComments(post(ENTE_INTRO_ID)).map(c => c.author), [1, ENTE_ID, 3]);
  const changed = reduce(initialState(), { type: 'like', id: ENTE_INTRO_ID }, { type: 'repost', id: ENTE_INTRO_ID }, { type: 'save', id: ENTE_INTRO_ID, collection: 'All posts' });
  assert.ok(changed.liked[ENTE_INTRO_ID]);
  assert.ok(changed.saved[ENTE_INTRO_ID]);
  assert.equal(changed.reposted[ENTE_INTRO_ID], '');
  assert.equal(initialState().liked[ENTE_INTRO_ID], undefined);
  assert.equal(initialState().saved[ENTE_INTRO_ID], undefined);
});
