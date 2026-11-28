# BeFake UI audit

Audit date: November 27, 2026.

## Varied ads in Home and Reels — November 28, 2026

- Added ten ad families: skincare serum, jeans, side-hustle courses, sneakers, meal kits, carry-ons, perfume, language lessons, mattresses and workout sets. Six are Reels and four are photo posts, including a two-slide jeans carousel. Each family has eleven alternate takes, its own caption, five action labels, comment/reply exchange, saved collection and DM response. The new copy includes ordinary sizing, price and product questions alongside a few remarks about suspiciously relevant ads.
- Marked the three earlier ad families and ten new ones explicitly for feed ordering. Spread ads through each catalog edition and consider Reels separately so filtering out photos does not bunch ads together. The final 2,928-item Home loop has 8–25 ordinary items between explicit ads; the 1,068-item Reels loop has 6–19, including wraparound. Sponsored lifestyle scenes remain part of the ordinary content mix.
- Catalog now contains 244 scenarios, with 120 new editions. Fixed the preceding one-family ID block so the earlier hotel-ad links, saves and comments retain their identity. Model checks cover the complete catalog, creator/situation spacing, ad distribution and all previously released ID blocks.
- Browser review at 393×852 checked skincare comments and the author reply, the jeans carousel and comments, and the course-ad comments/share sheet. Sharing the course ad into the local demo conversation produced its specific response. At 320×568, shortened new action labels and checked all six new Reel families: no label overlap or horizontal overflow. No browser warnings or errors appeared. These were browser viewport checks, not physical-device tests.

## Selected mask favicon — November 28, 2026

- Applied the user-selected standalone happy mask to the favicon, app icon and Apple touch icon. Trimmed only empty black margins and centered the original artwork; no new generation or shape changes.
- Exported each size directly from the source crop: 16, 32, 48, 180 and 512px. The mask fills about 14px vertically in the 16px asset; inspected the 16px, 32px and 48px files at native display size.
- Verified all six PNG dimensions and opaque backgrounds. The ICO contains the same dedicated 16/32/48 PNGs. Favicon metadata now uses v7, independently of the v5 wordmark.
- TypeScript passed. Local HTTP verification confirmed a 200 home response, seven v7 metadata links, and six referenced assets returning 200 with bytes matching the installed files. Stopped the temporary development server after checking.

## BeFake naming and ad content — November 28, 2026

- The active app, source, and documentation now use BeFake for in-world references. Retired external-download scripts and original research records live in the ignored local reference archive; downloaded materials were preserved.
- Storage and vacuum reels now explicitly describe ads and include context-specific questions about why BeFake showed them. Added a hotel-ad post family with eleven alternate takes, matching actions, a price/fees reply, and comments about repeat ads. These are fictional comments, not descriptions of microphone access.
- Catalog: 234 scenarios, 2,808 editions. The fifth released ID block is fixed at twelve scenarios so existing links, saves and comment anchors survive the addition.
- TypeScript and all 49 model/gesture tests passed, including preservation checks for the fifth released block. A source/docs scan found no remaining external-app naming. No layout or gesture changes in this pass.
- Generated a standalone smiling-mask favicon refinement with sharper upper corners and no shape behind it. Initially shared as a preview; the subsequent user selection and installation are recorded above.

## Reference baseline

Original external links and research scripts are preserved in the ignored local reference archive. This document keeps the implementation and verification record.

the reference app ships different layouts across regions and experiments. This implementation uses the mobile Home/Reels/DM navigation and profile geometry shown in Meta's published 2025 screens, plus its stories and messaging references. It is a parody, with deliberate changes for text media, fictional accounts, contextual action bubbles, and a narrow desktop layout.

- Home, Reels, and DMs: September 2025
- Reposts, profile tabs, and Friends: August 2025
- Messaging controls and editing
- Story viewer and stickers
- Comments sheet reference
- [Hugeicons React integration](https://hugeicons.com/docs/integrations/react/quick-start)

## Screen and interaction coverage

| Surface | Checked |
| --- | --- |
| Home | Header, the reference app story-ring gradient and spacing, seen/close-friends states, action spacing, carousels, likes, comments, profile links, locations, feed virtualization, returning from another tab |
| Reels | Right-side icon rail, copy bubbles to the left, counts, swipe, tap/hold pause, double-tap like, progress, audio, follow, profile playlist, comments and sharing |
| Stories | Progress segments, account navigation, hold pause, replies, likes, share, poll, story options, own viewers, close friends, highlights |
| Profiles | Name/stats placement, follow and message, 3:4 grid, reels/reposts/tags, followers/following, editing, profile share |
| Explore/search | Alternating tile layout, account search, audio/tag/place results and destinations, empty states |
| Notifications | Date grouping, linked post, highlighted comment, closing comments leaves the post open |
| Saved | Collections, creation, saving/removing, opening content, reload persistence |
| Messages | Inbox, requests, recipient selection, thread layout, shared posts, replies, reactions, attachments, voice transcript, simulated call, conversation details, media viewer |
| Creation | Template gallery, Post/Reel/Story switching, caption, text editing, tagging, location, music, duration, poll, story audience, publishing and subsequent comments/notices |
| Other | Notes, account sheet, activity menu, About, Privacy, browser back and modal dismissal |

## User journey fixes, November 27

This pass used the running app to publish a tagged two-slide carousel, a 30-second reel, and a close-friends story with a poll. The resulting posts, comments, notifications, tags, saved collection, and repost appeared in their destinations.

- Feed virtualization now uses the same initial dimensions during server rendering and hydration, then measures the column before painting.
- Returning from a profile now preserves the carousel slide. Returning from a search result preserves the search query and results.
- Editing a message and pressing Back returns to the inbox instead of reopening the message action menu. A thread opened from a profile returns to that profile.
- Creating a collection from a post saves that post immediately. Completing a save/share closes the appropriate sheet stack.
- Story text and poll controls no longer sit beneath an invisible toolbar. The plus on your story avatar opens the Story composer separately from the story viewer.
- Story menus, viewer lists, and sharing keep the paused story visible underneath. Sending a story returns to the viewer.
- New highlights select existing stories, take a name, and appear on the profile. Their text covers use thumbnail-sized text. Saved highlights survive story expiry and reload.
- Profile reel viewers have a Back button. Returning to the main Reels tab retains its separate position. “Not interested” skips only the hidden reel.
- Message requests open the accepted conversation and return to the inbox. Voice-message pause/resume and cancelled video-call history were exercised.
- Bottom sheets have a drag handle, expansion/dismissal gestures, fixed input rows, and a consistent dark surface. Full-screen forms and follower lists fill the column instead of inheriting partial-sheet height.
- Profile pictures use brighter purple, pink, teal, orange, blue, and gold colors. Unseen, seen, and close-friends story rings retain distinct treatments.

Mobile comments and sharing were checked at 320×568, including posting a comment, expanding the sheet, and dismissing it. Desktop home and the composer were checked in the centered 430px column at 1280×900.

## Second audit, November 27

This pass repeated browser journeys with existing saved state and checked additional transitions and invalid inputs.

- Publishing from an open story now selects the newly published story immediately, rather than retaining the previous account index.
- Inbox searches and follower-list searches survive opening a conversation/profile and returning. Cancelled or sent DM replies do not reappear after navigation.
- The main Reels tab exits a profile-specific reel playlist. Scrubbing a paused reel changes the text segment immediately, including seeking back to the start.
- Audio pages include secondary accounts’ profile reels and catalog variants. “Use audio” retains the original creator, and published reels remain linked to that creator’s audio page after reload.
- Creating a collection with an existing name does not unsave its selected post. Built-in collection names cannot shadow Saved/Likes destinations.
- Empty content cannot be published through alternate Share buttons. Action copy and scripted comments adapt references to removed/nonexistent slides.
- Full-screen composer keyboard focus wraps between visible controls. Numeric account input is normalized before generating a profile.
- Browser history captures the page being left so Back/Forward can restore its scroll position. The home feed retains its refreshed catalog offset across tabs.

The final production session reported no console warnings/errors. At 320×568 the comments composer ended at the viewport edge, with no horizontal overflow. The production build and TypeScript checks passed.

Additional exercised flows: profile edit/save/reload, reversible following and counts, notification-to-comment links, test-post deletion, photo viewing and unsend, stickers, new conversation and scheduled reply, note publish/delete, and duplicate collection creation. Twenty model tests cover the added audio, collection, account, and copy regressions alongside the existing catalog/state tests.

## Responsive and performance checks

- Browser checks at 390×844, 320×568, and 1280×900.
- Desktop column measured 430px and centered in the 1280px viewport.
- Longest catalog reel checked at 320px with all four action bubbles visible and no horizontal overflow.
- Deep feed checked with nine virtual cards mounted; changing tabs retained the scroll position.
- Model test simulates 7,200 five-second scroll steps, covering ten hours of catalog traversal. This is not a ten-hour browser endurance test.
- Twenty model tests cover catalog integrity, every reachable profile, comments, saves, follows, follower removal, scheduled DMs, publishing, story views, tags, attachments, message edits, deletion, archived highlights, and state restoration.

## Scope

All people, responses, calls, and media are fictional and local. No external account, live chat, real recording, video hosting, or AI generation is connected. Physical mobile keyboard and OS gesture behavior were not tested on a device. Public reference images establish the layout baseline; they do not establish pixel-for-pixel equivalence across every the reference app version.

## Mobile keyboard and gestures — November 27, 2026

- The app now follows visual viewport height **and** vertical offset, with keyboard detection covering both visual-only resizing and content resizing. Pinch zoom does not trigger a keyboard layout. Mobile text inputs use 16px type without disabling page zoom.
- DM resizing keeps the latest message above the composer; reading older messages no longer forces a jump to the bottom for incoming messages. Comment submission scrolls its own list instead of the document. Send, reply cancellation, and comment emoji taps retain input focus.
- DM swipe-to-reply locks its axis, tolerates small long-press movement, suppresses clicks after a swipe, and resets on cancellation, lost pointer capture, app blur, or opening a sheet.
- Sheets support handle/title dragging and downward touch pulls from list tops; scrolled lists keep their normal scrolling. Expanded sheets collapse before dismissal. Partial drags settle without replaying the opening animation. Closing a sheet does not refocus the underlying text field and reopen its keyboard.
- Tall sheets expand while typing. Share footers and avatars compact on short screens; exceptionally short landscapes allow the complete sheet to scroll. Safe-area padding is removed above the keyboard, and toasts follow the visible viewport.
- Browser checks used 390×844, 390×400, 320×568, 320×300, and 320×220 viewports. Checked comment reply/emoji/send, composer bounds and focus, DM horizontal and vertical pointer drags, sheet expand/collapse/dismiss/partial drag, share search/selection/message, and extreme-height scrolling. The disposable comment was removed afterward.
- The browser tool provides viewport resizing and mouse pointer drags, **not a real software keyboard or native touch injection**. iOS/Android physical keyboard animation, native long press, touch cancellation, and content pull-to-dismiss remain device verification items. Pure regression tests additionally cover viewport calculations, direction locking, and sheet release outcomes.
- Updated the BeFake wordmark to locally hosted Outfit at weight 500, with tightened spacing, after comparing Meta's August 2026 before-and-after. This approximates the new simpler lettering; it is not Meta's proprietary wordmark font. The OFL license ships with the font.

Production verification: all 23 model tests, type checking, and the optimized build passed. At 320×220, the share-message input and Send button both remained inside the visible viewport (Send ended at y=210). A DM sent with the reduced viewport retained composer focus. Scrolling up to y=1368.5 stayed there through another viewport resize and an incoming scripted reply; the test message was then unsent. The desktop column measured 430px centered at x=425 in a 1280px viewport. The fresh production tab reported no console warnings or errors. Preview processes were stopped after verification.

Physical-device follow-up: no connected iPhone or Android was found, and no remote device session is available. [The device matrix](phone-device-tests.md) therefore remains unrun. Static review found a native touch/pointer ownership conflict in the sheet handle and a reversed-pull reset case; both were fixed. All 24 model tests and the production build pass after those fixes. These checks are not physical-phone validation.

## Final official-screenshot comparison — November 27, 2026

Opened Meta's published screenshots in the browser and compared them with the running app. The reference assets were:

- Home, Reels and inbox: September 2025 announcement, [three-screen image](https://about.fb.com/wp-content/uploads/2025/09/3-up_16x9.png?w=960&resize=960%2C540).
- Profile proportions, repost tab and feed actions: August 2025 announcement, [profile/feed image](https://about.fb.com/wp-content/uploads/2025/08/01_Repost_Carousel-02.jpg?fit=1920%2C1672).
- Message bubbles, composer controls and floating message menu: February 2025 DM announcement, [DM image](https://about.fb.com/wp-content/uploads/2025/02/01_Translation_Carousel-01.jpg?fit=1920%2C1672).
- Story progress, header and reply footer: May 2024 announcement, [Story image](https://about.fb.com/wp-content/uploads/2024/05/03_Reveal.jpg?w=960&resize=960%2C836).
- Comments sheet: May 2023 announcement, [comments image](https://about.fb.com/wp-content/uploads/2023/05/GIF-Comments-16_9@3x-1.png?w=960&resize=960%2C540).

Changes from this comparison:

- Replaced the DM action bottom sheet with a floating emoji row, selected-message preview, timestamp and action menu over a blurred conversation. It stays within the visible app column, scrolls at short heights, traps keyboard focus and supports Escape dismissal.
- Added the DM composer's plus button. Its Photo, Voice message, Sticker and Saved posts entries use the existing working pickers. Closing a picker returns directly to the conversation.
- Single-post Saved covers fill their complete tile. Mosaic cover text is constrained within each cell at narrow widths.

Repeated browser journeys covered Home/carousel/comments; main Reels and profile-specific reel playlists; own and other profiles; inbox, new-message recipient search, requests, message reply/edit/unsend, conversation details, shared media and simulated calls; Explore/search, empty results and tag destinations; Story options/reply/poll; Post/Reel/Story gallery and editor navigation; notification-to-comment highlighting; collections and profile sharing. Previously exercised publishing, audio, notes and state restoration remain documented above.

At 320×568 the empty DM composer measured 298px wide with a 108px input, and its Send state remained inside the viewport. At 320×220 the floating message menu stayed at y=12–208 and scrolled its remaining actions. Tab/Shift+Tab wrapped inside the menu. The disposable edited DM was unsent after verification. The browser reported no console warnings or errors during this pass.

Production verification: all 24 regression tests and the optimized build passed, including type validation. The desktop column measured 430px at x=425 in a 1280px viewport. The production message menu remained inside 320×220, and both Escape and a tap outside dismissed it. The extra-options Sticker picker closed directly to the thread. The fresh production tab reported no console warnings or errors. Floating menus also account for the app's safe-area insets.

These are desktop-browser viewport and pointer checks. The official images span several the reference app releases, and some show light mode. They establish a visual reference, not proof of every current account's UI or physical iOS/Android behavior. Text media, contextual action labels, fictional interactions and omission of settings remain deliberate project choices.

## Additional official-reference pass — November 27, 2026

Reopened the September navigation, August profile/repost, and February DM screenshots above. This pass found and addressed additional differences:

- The five main tabs now accept horizontal swipes, following Meta's published navigation behavior. Direction locking preserves vertical scrolling. Carousels, Stories/Notes/highlight trays, focused fields, nested profiles/reel viewers, threads and modal sheets retain their existing gestures. Screen-edge starts remain available to the browser. Returning to a tab preserves its previous screen state.
- The Reel icon now uses Hugeicons' rounded square play symbol, matching the newer official navigation and profile tabs. The DM composer uses the circled plus shown in the DM screenshot.
- Consecutive text messages from the same sender use joined bubble corners, a smaller gap and one incoming avatar at the end of the group. Group conversations show sender names. Timestamp separators replace the generic “Your conversation” heading.
- The floating DM reaction row now includes its plus control. It opens a scrollable 24-reaction picker; choosing a reaction closes the complete overlay stack and updates the selected message.

Browser verification: swiped Profile → Explore → Inbox → Reels → Home and back; checked the Profile boundary; advanced a carousel without leaving Home; advanced Reels vertically and tested an incomplete horizontal pull; verified DM swipe-to-reply and cancellation; checked joined incoming bubbles and group sender labels; selected and removed expanded reactions at 390×844 and 320×220. No console warnings or errors appeared. A new regression test covers swipe distance, velocity, direction locking and incomplete pulls, bringing the total to 25. Native touch and physical keyboard validation remain pending as described in the device matrix.

## Content and Reel separation pass — November 27, 2026

Reviewed public the reference app pages directly, including a food Reel and its comments, a gym Reel and its comments, and a personal photo post. Public post URLs worked after dismissing the reference app's signup prompt; the main feed required login. Used the mix of practical questions, compliments, teasing and ordinary updates as editorial context. BeFake's wording and people are fictional; no scraped posts or real comments are included. Reddit discussions about group planning and story-viewer anxiety informed situations, not claims about the reference app's ranking behavior. X searches did not provide usable direct posts.

Rewrote all 160 existing situations and their eleven alternate takes, captions, action labels, feedback and comments. Added 23 situations, including gym selfies, swimsuit dumps, shirtless weather updates, plain selfies, Close Friends photos, crush likes, family comments and wedding outfits. The 2,196 editions retain a bounded looping feed. New content is mixed into the opening feed and Explore, and eighteen composer choices share the same authored text and reactions. Original catalog and profile-only links retain their authors and edition mapping; existing sixth-comment anchors are retained.

Reel panels now move as a whole with a 12px charcoal gap, rounded moving edges and a short settling transition. Both swipe directions, wheel scrolling and arrow keys use the same transition. Inactive previews and panels in motion are inert. Incomplete pulls settle back; resize, backgrounding, modal opening and unmount cancel an unfinished transition. Reduced-motion users skip the transition.

Browser QA uses responsive desktop-browser viewports, not physical iOS/Android devices. Forward/reverse mouse swipes were observed; DOM geometry confirmed the 12px gap and inert preview controls. This does not replace the physical-device checklist in phone-device-tests.md.

## Copy read-through — November 27, 2026

Scrolled the home and Reel feeds, opened comment threads and creator replies, followed profiles into alternate posts, and checked action feedback at 390×844 and 320×568. Separately reviewed all 183 authored situations and their eleven alternate takes against their captions, five action labels and comment threads.

- Replaced repeated “ask about…” directions with viewer reactions and questions. Shortened long bubbles after observing crowding near the author row on the smaller viewport.
- Fixed conflicting details, including the partner/friend photographer, voice-note duration, forgotten groceries, old-like dates, outfit choices and alternate captions. Creator replies now answer their parent comment; independent comments no longer depend on being replies to a different commenter.
- Added straightforward updates among the jokes: a loaf of bread, a short run, a sleeping dog, a haircut, a friend's gig and coffee before work. Likes, saves and reposts use ordinary confirmations instead of another punchline.
- Gave the recipe-discussion posts an actual subject and corresponding disagreement. Kept the expanded selfie/thirst-trap situations and their related comments.
- Mixed creators and subjects in the feed. Catalog IDs, edition mappings, comment IDs, saves and published user content are unchanged. A regression check verifies that neither Home nor Reels has adjacent posts by the same creator, including edition and loop boundaries.

The read-through also reproduced a feed-position reset after dismissing comments. Navigation writes now retain Next's history metadata, preventing Back from reloading the app. Browser checks confirmed identical scroll positions before and after comment dismissal at 1121.5px and 5252.5px, and exercised profile navigation back to Home. Temporary diagnostics were removed. Final browser logs contained no warnings or errors.

Validation: 29 model tests, production build/type validation and `git diff --check` passed. Browser checks used desktop responsive viewports; this pass does not claim physical phone or ten-hour manual testing.

## Liquid Glass navigation — November 27, 2026

Updated the bottom navigation at the user's request using the dark iPhone examples in [Apple's Tab bars guidelines](https://developer.apple.com/design/human-interface-guidelines/tab-bars). The existing five destinations and Hugeicons remain; the bar now floats 12px from the edges, with safe-area-aware bottom placement, a translucent blurred capsule, a fine reflected edge, labels and an animated selected-tab pill. This is a CSS rendering of the reference, not Apple's native Liquid Glass renderer.

Scrollable content passes beneath the bar, with enough end padding to reveal the last row. Reels reserve space for their progress scrubber and controls. Threads retain their full-height composer. Keyboard-open layouts hide both the bar and its reserved space. Reduced motion, reduced transparency, increased contrast and browsers without backdrop filtering have fallbacks.

Browser checks covered all five tabs, horizontal tab swipes, unread badges, opening/dismissing comments, entering/leaving a conversation and returning to a saved Search query. At 320×568 every tab target measured at least 57×54px, with no label overflow. At 390×844 the bar was at y=768–832 and the Reel ended at y=756. At 1280×900 the bar remained within the centered 430px app column. With Search focused and the viewport reduced to 320×300, the keyboard state hid the bar and removed its content padding; restoring the viewport restored navigation. No console warnings or errors appeared. These are desktop viewport and pointer checks; physical iOS/Android keyboard and native material rendering are not verified by them.

Validation: all 29 model tests, TypeScript, the optimized production build and `git diff --check` passed.

## Liquid Glass reference refinement — November 27, 2026

Reopened the full-resolution [dark Music tab bar](https://developer.apple.com/tutorials/images/com.apple.HIG/tab-bar-with-accessory-expanded~dark@2x.png) and [tab anatomy image](https://developer.apple.com/tutorials/images/com.apple.HIG/tab-bar-anatomy-callouts~dark@2x.png). Reviewed the interaction, flexible material and temporary lens demonstrations in [Meet Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/), including its scroll-edge guidance.

The previous surface and selection were too bright, the bar was too close to the side edges, and pressing a tab shrank its icon. Adjusted the bar to 62px tall with 4px internal padding and proportional side margins (24px at 390px). Darkened the material and resting selection, softened the edge reflections, reduced the inactive label weight and added a non-interactive bottom fade. The fade and reserved content space disappear with the bar while the keyboard is open.

The selection now has separate position and shape animations: a 400ms settling translation and a short lens flex. Touching it lifts and illuminates the selection without shrinking the icon. Dragging across tabs tracks the pointer and commits the destination on release; releasing outside the bar cancels. New input can interrupt an unfinished transition. Pointer cancellation, lost capture, resize, window blur, backgrounding and modal presentation clear the preview. Enter/Space and assistive clicks retain button behavior. Reduced motion disables the flex and translation animation. Timings are a visual approximation, not measured values from Apple's native implementation.

Browser verification covered taps across all five tabs, five rapid switches, a long tab jump, slide-to-select, an outside-release cancellation, Enter/Space, one-step Back, active-tab scroll-to-top, comments, and a focused Search field with a 320×300 keyboard-sized viewport. The settled selection aligned with its button at x=295.203125 at 390px. At 320×568 the targets measured at least 54×54px with no overflowing labels. At 1280×900 the 376px bar stayed inside the 430px app column. No console warnings or errors appeared. These checks use desktop pointer input and responsive viewports, not a physical iPhone comparison or Apple's native renderer.

## User screenshot comparison and content pass — November 28, 2026

Used the five WhatsApp JPEGs downloaded November 27 at 23.35.01, 23.39.04, 23.39.16, 23.39.28, and 23.39.40 as the primary references for Home, Reels, Inbox, Explore, and Profile. The preceding Apple-stock navbar measurements are superseded by these app-specific screenshots. Private screenshots were viewed locally and were not copied into public app assets.

Updated the bar to icon-only white controls with a neutral gray selection, 57px normal height and 50px on Reels, proportionally narrower on Reels. Kept drag selection, interruptible motion, safe-area spacing, accessibility labels, and reduced-motion/transparency handling. Native iOS refraction and motion remain web approximations, not a claim of pixel-identical native rendering.

Matched blue-black chrome, story tray proportions, centered account headers, pill searches, uniform portrait Explore tiles, and Reel author/audio placement. Reels now include a Save control. The inbox now has working Primary/General folders, unread filtering, notes and a fictional friend map. Own profiles use the screenshot's setup row, dashboard, banner, suggested-account cards, and three default grid tabs. Reposts appear when applicable; highlights remain available through the menu. Demo identities and text media remain intact.

Aligned full-screen people lists, follow controls, comments and share sheets with the same palette and sizing. Reviewed Meta's official comment example; that image is older and is not evidence of every current native detail. No recent official screenshot of the likers list was available in this pass.

Browser checks covered all five screens at 393×852, a 320×568 pass, desktop narrow-column layout, navbar drag selection, profile banner saving, dashboard navigation, Primary/General moves, unread filtering, map opening, comments/replies/post/delete/dismiss, share-sheet layout, likers search, linked profiles, and DM swipe-to-reply. A comment-dismissal check exposed browser focus scrolling the hidden-overflow Reel track; `overflow: clip` now prevents the track from retaining an unwanted scroll offset. Verified the track stays at zero and the current panel returns to y=0. No browser console errors were reported. Actual mobile keyboards, Safari's renderer, and physical-device gestures still require device testing.

Reviewed the first 12 public posts at Satiregram and saved the grid images under the ignored `.local-references` directory. Added 18 original visual situations (216 entries including alternate takes), rewrote 28 existing openings, and retained the strongest existing content. New situations include matching action copy, comments, captions, and DM replies. Released ID blocks remain stable across the expansion from 2,196 to 2,412 catalog IDs.

The resumable CLI archive script supports gallery-dl 1.32.21 by default and an alternate downloader as an alternative, with pinned official PyPI dependencies, metadata, logs, status files, and no app/runtime dependency. Anonymous attempts from both tools failed at the reference app profile/post metadata; gallery-dl also returned HTTP 401 for a directly linked public post. The public browser hit a login gate after its preview. Twelve reference previews are saved, but those do not constitute the full archive. The user chose to keep the download unauthenticated; no browser cookies were accessed.

Final checks: Reel like counts open the likers list without changing the like state. Inbox filter controls fit at 320px, and the notes row matches the reference's vertical spacing at 393px. Profile suggestion cards use the reference's filled surface and indigo buttons. All 32 model tests and the optimized production build, including type validation, passed. The build reported an outdated Browserslist data warning. No browser console errors appeared during the final layout checks. Temporary viewport overrides were reset and the development server was stopped.

## Consistent navigation size — November 28, 2026

The user's latest preference supersedes the narrower Reel navbar in the reference image. Removed the Reel-specific height and side-inset overrides. All pages now inherit the same 57px height and proportional horizontal margins; the Reel's reserved content space follows that shared height.

Browser measurements across Home, Reels, Inbox, Explore, and Profile were identical: 349.78125×57px at x=21.609375, y=777 in a 393×852 viewport; 284.8125×57px at y=493 in a 320×568 viewport. Inspected the Reel controls and progress bar above the larger navbar at both sizes. No console errors appeared. Reset the temporary viewport and stopped the owned development server.

Added a browser-console grid exporter for the user to run on Satiregram's profile. It reads rendered links and image elements, scrolls the grid, and prepares preview ZIPs plus a JSON manifest. No cookie/storage access, external script imports, or the reference app API calls; image fetches omit credentials. Fixture checks covered duplicate posts, foreign-profile and unsafe-image URL exclusion, cookie access prohibition, successful downloads, three-failure stopping, dialog stopping, and invalid starting profiles. Python's ZIP reader verified the resulting archive contents and CRCs. This validates the exporter logic, not live the reference app CORS compatibility or completeness on the user's signed-in account.


## Reference-led content and quieter identities — November 28, 2026

Reviewed all 126 unique images in the three user-provided Satiregram preview ZIPs before implementation. The local review classified 58 strong references, 47 adaptable references, 20 skips and one unreadable image. These are a partial archive; the ZIPs do not establish a complete account download. Reference images remain in the ignored local reference directory and are not shipped as app assets.

Reviewed the 201 existing situations as complete units: main text, eleven alternate takes, caption, five action labels, creator reply, other comments and sharing response. Retained the stronger photo dumps, gym and beach photos, pets, candid photos, coffee/manicure shots and parking-lot sunsets. Reworked vague openings into concrete scenes and corrected contradictory details. Added 20 original situations inspired by the strongest reference themes: staged coffee tables, car badges, borrowed dogs, window and brick-wall portraits, workout sets, Halloween outfits, beach jumps, arranged bookshelves, reading-in-bed photos, cookie stacks, vinyl before a turntable, fruit boards, fireworks, family photos, kitchen parties, flower closeups, autumn boots, cinema tickets and unrelated selfie captions. Total: 221 situations and 2,652 editions. These are original adaptations, not imported captions or images.

The catalog now explicitly authors photo/Reel format instead of deriving it from numeric IDs. All situations have specific DM replies. Released ID blocks of 160, 23 and 18 retain their original stride, protecting existing links, saves and comment anchors. The opening feed mixes new and retained scenes; Home and Reels avoid adjacent posts by the same creator across edition and loop boundaries. The composer has 24 choices. Editing a template's media text switches to ordinary feedback, rather than carrying over scene-specific reactions that may no longer fit.

Following the user's subsequent preference, all avatars now use flat charcoal tones and smaller, soft-gray initials. Username labels and account-list names use lighter weight and muted gray. Removed message navigation badges, unread dots and bold unread rows, plus the header notification dot. Read state and message history remain intact. Reduced the wordmark from 34px to 30px. Navigation dimensions and motion were not changed.

Browser checks at 393×852 and 320×568 covered Home, Reels, the longest authored Reel, expanded recipe and workout-set comment exchanges, sharing the new workout Reel and receiving its matching DM response, composer preview/caption, profiles and follower lists. The longest Reel's copy and five action bubbles fit without horizontal overflow; the small-screen comment composer remained inside the viewport. Confirmed no unread badges on Home or Messages, including after a new demo reply. Avatar fills were neutral RGB values with no gradients; usernames rendered at weight 500. The navigation remained 349.78125×57 at 393px. No console errors or warnings appeared during this browser pass. These were browser viewport checks, not physical iOS/Android keyboard tests. Temporary viewport overrides were reset and the owned development server was stopped.

## Dry copy, influencer formats and photo separation — November 28, 2026

Rewrote all 221 existing scenario families and their eleven alternate media texts. Removed added punchlines such as the sandwich not matching and the cat bed being available. The situation now carries the observation: staged wake-ups, cropped surroundings, affiliate links, thirst traps and deliberately casual photos. Reviewed captions, action labels, comment exchanges and shared-post replies together; revised companion copy in 73 existing families and retained ordinary responses where they fit. Story slides and highlights no longer append unrelated endings.

Added twelve complete original families covering brand-trip itineraries, slow-living shopping links, vacation filming, motivational B-roll, age-based advice, filmed offline weekends, feed resets, year recaps, new sponsored favorites, workday vlogs, airport advice and reset shopping lists. Current format references included Later's 2026 Reel roundup and indexed public influencer examples; no source captions were imported. Occasional forgettable-Reel lines appear across several topics. The catalog now has 233 families and 2,796 editions. Released ID blocks remain fixed so old saves, links and comment anchors retain their identity.

Search and Profile tiles now use a subtle #303030 border and 14px upper-right format icons. Multi-photo posts use a native horizontal scroll-snap track with an 8px gap, rounded edges and a faint inset outline while moving. Dot controls, arrow keys and mouse dragging navigate the same track. Touch scrolling is left to the browser. Returning from another tab and resizing preserve the selected photo; full reload still resets short-lived view state as before. Navigation dimensions are unchanged.

Browser verification at 393×852 covered Home, Search, Profile, a new brand-trip Reel and its expanded creator reply. Confirmed the tile borders and icon sizes through rendered styles, inspected the carousel gap during an actual transition, and exercised dots, arrow keys, mouse swiping and tab return. Resizing to 360×800 kept the selected slide aligned at the new width. No console warnings or errors appeared. These checks used desktop browser viewports and pointer input, not physical iOS/Android touch or keyboards. The temporary viewport override was reset. TypeScript, all 35 model tests and `git diff --check` passed.

## Gesture settling, original creation choices and single grid dividers — November 28, 2026

Removed photo-carousel arrows. Mouse dragging now follows the pointer continuously, then snaps to a photo; touch keeps native horizontal scrolling. Short and outward pulls return to the current photo. Pointer cancellation, blur and resize restore snapping without triggering a like. The existing 8px separation, slide dots and keyboard controls remain.

Reels now commit a single absolute destination when the slide transition ends, with a fallback for interrupted animation. Accepted pointer IDs, lost-capture handling and pre-paint resets prevent an interrupted drag from leaving a panel halfway across the screen. Trackpad input is grouped into a continuous gesture: the momentum tail cannot advance another Reel after the first transition finishes. Added regression coverage for long momentum tails, input during a transition, deliberate flicks and short/horizontal pulls.

Search, Profile and all three creation pickers have zero grid gaps or outer padding. Tiles draw only a right and bottom divider; every third tile omits its right divider. Adjacent edges therefore sum to one pixel instead of two. Creation tiles use the same 3:4 shape and small corner marker. Search empty states fill and center within the space between the search controls and navigation, including the Accounts filter and empty recent searches.

Revisited the local 126-item Satiregram review and 42 images across seven contact sheets. The live the reference app profile could not be fetched in this pass. Read the creator's [2016 interview](https://birdinflight.com/en/inspiration/experience/satiregram-a-losing-battle-with-selfie-and-foodporn.html) as context, not evidence of current the reference app trends. The proposed direction is a short first-person admission about the reason for posting, with recognizable visual details and ordinary captions/replies. The intended response is self-recognition or wanting to send it to a particular friend; virality remains a hypothesis to test. No reference captions or images were imported.

Replaced the composer’s reused catalog presets with 24 original choices: eight Posts, eight Reels and eight Stories. Each has its own media text, caption, actions, comments and sharing response. The mix includes thirst traps, friendship, family, small-business promotion, travel filming, everyday lifestyle content and an occasional forgettable-advice Reel. Tests verify no media text overlaps the 2,796-edition browsing catalog or another picker choice. Stable template IDs preserve drafts; untouched old catalog presets migrate, while custom text and shared-story drafts remain intact. Switching formats preserves each selection during composition. Edited media clears the misleading tile-selection marker and receives ordinary feedback. Reusing audio starts with an original Reel choice.

Browser checks covered repeated Reel swipes, short pulls, reverse swipes, a multi-page wheel gesture and resize interruption; all settled at a single aligned panel. Carousel checks covered full, reversed, short and outward drags without accidental likes. At 393×852 and 320×568, measured shared borders at one pixel with no grid gaps, checked centered empty results, all three picker formats, per-format selection retention, Reel captions, Close Friends story editing and custom-text selection. Published one temporary local Post, verified its three authored comments and removed that test Post. No browser console warnings or errors appeared. Viewport overrides were reset. These were browser checks, not physical iOS/Android keyboard tests. TypeScript, all 38 model tests and whitespace checks passed.

## Posting motives across the existing catalog — November 28, 2026

Reviewed all 233 existing families, their eleven alternate takes, captions, five actions, comment exchanges, saved collections and DM replies against the approved first-person-admission direction. Revised 188 families, including 47 primary media lines and 326 alternate lines; retained the strongest observations and ordinary responses. Friends, pets and family have room for affection. Vanity, staged casualness, thirst traps, brand trips, shopping routines and motivational content keep the sarcasm. Removed redundant punchline endings and corrected perspective changes and comments referring to details absent from alternate takes. Occasional forgettable-Reel lines remain.

Added 43 authored caption overrides where an alternate take explicitly describes its caption. Feed and profile editions now resolve the caption alongside the media, including repeating profile takes. The catalog remains 2,796 editions with unchanged family order, formats, author IDs, slide counts and comment anchors. Personal posts and creation choices remain separate. An ad hoc comparison found no repeated media strings; action labels are at most 32 characters and media lines at most 78 characters.

Browser checks at 393×852 and 320×568 covered the revised feed, brand-trip and phone-reenactment Reels with expanded author replies, the forgettable-motivation Reel's action bubbles, and the alternate photo dump with its matching “life lately” caption and comments. No console errors or warnings appeared. Viewport overrides were reset and the temporary tab closed. These were browser viewport checks, not physical-phone tests. All 39 model tests, TypeScript and whitespace checks passed; regression coverage includes caption selection, repeating profile editions and preservation of personal captions.

## Sequential feed reading and contextual replies — November 28, 2026

Scrolled through Home and the first 90 Reels, including all 83 opening Reel situations and the beginning of their alternate takes. Opened comment threads during the pass and reread all 233 families' main media, captions, actions and comments in the source, checking affected alternate takes as well. This was a sequential reading pass, not a claim to have opened all 2,796 editions in the browser.

Revised 44 families: 12 primary lines, 18 alternate lines and supporting copy. Clarified the branch in the dog-at-the-gate post and the discarded water in the pasta post; removed the finished-book caption's contradictory spoiler request. Shortened the voice-note and getting-ready descriptions, made the two motivation Reels' reactions distinct, and replaced Save labels that promised absent tutorials, recipes or projects. The family-comment situation now has eleven authored alternate exchanges that follow the depicted request or family interaction, preserving five comments and the same parent/reply IDs for each edition.

The scroll also exposed an outfit-transition alternate only four swipes after its first version. Catalog ordering now avoids a situation seen in the previous 18 Home posts or ten Reels. Regression checks verify that spacing across editions and the full catalog loop while retaining creator variety and stable post IDs. Browser rechecks confirmed the new sequence, expanded family lunch and ride-request exchanges, the pasta replies and revised action bubbles at 393×852 and 320×568. No console errors or warnings appeared. The temporary viewport was reset and the tab closed. All 41 model tests, TypeScript and whitespace checks passed. Physical-phone testing was not performed in this pass.

## Stories, DMs and notification context — November 28, 2026

Read the complete 29-slide friend story tray in the browser. Kept ordinary pet, food and home updates; revised the hair poll, song hints, gym/outfit stories, coffee and reading scenes around why the person posted them. Removed the generic closing slide from fallback stories and the contradictory second public/close-friends selfie. Checked all 233 catalog share replies against their situations in source.

DM changes:
- Added six private-photo choices and three short voice transcripts with matching replies, separate from publishing templates.
- Replaced random text reactions with narrowly matched scripts. Unrecognized text gets a read receipt, without a made-up response or typing indicator. Repeated identical responses are suppressed; edits and follow-ups cannot leave a stale answer queued.
- Story replies retain their selected slide. Forwarded stories say “Shared a story”; note replies quote the original note. Inbox and swipe-reply previews distinguish posts, reels, photos, voice messages and stories.
- Kept the Cam/viewer joke only on the original selfie, rather than every custom story. Removed forced filler from empty states and the call preview.

Notifications now navigate by explicit targets. Replaced the mismatched Jules comment-mention fixture with Mia tagging Avery in the group photo dump, and supplied the real tag list. Sam’s reel notification opens Sam’s conversation; published-comment notices still open the matching comment. Cam’s follower notice matches the follower state. Existing-browser fixture repairs preserve custom messages, posts, reactions, times and explicit follower removals.

Browser verification at 393×852 and 320×568: all story-tray slides; Mia’s second-slide reply and return to that same slide; sharing that slide to Sam; Mia’s jacket note/reply; private charger photo and response; voice picker; tag notification and its people list; comment notification and highlighted comment; DM notification and its thread. The note sheet and message composer fit both tested widths. Historical hot-reload compile errors from an intermediate edit were corrected before this pass. This was browser viewport testing, not testing on physical phones.

Validation: 48 model tests and TypeScript checking pass, including new coverage for mismatched/unknown messages, story context, private media, superseded replies, notification claims and existing-browser migration.

## Generated branding and stable startup — November 28, 2026

Generated a BeFake wordmark with the supplied the reference app lettering as the style reference using the built-in image generator. Installed the transparent PNG in the Home header, initial loading header and About sheet; preserved the feed-menu button and reserved the same 108×36 box before/after loading. Preloaded the image and removed the unused Outfit font preload. The dark theme displays the black artwork with CSS inversion. Generated a matching camera/gradient app icon and exported 16px/32px favicons, a 180px Apple touch icon and a 512px app icon. Versioned metadata URLs refresh cached favicon assets. Asset details are recorded in `brand-assets.json`; original generation records remain in the private reference archive.

The initial server/default demo state previously painted before localStorage hydration, briefly showing unseen rainbow stories and inserting saved posts later. App startup now shows only the fixed logo header until saved state and the requested route are ready. No stories, feed cards or navigation controls mount against the wrong state. Virtual-feed rows now use container-relative CSS sizing from their first render rather than changing their positions when an estimated 720px height is measured; the windowing calculation still follows actual column width for scrolling.

Temporary requestAnimationFrame and PerformanceObserver instrumentation was installed before hydration and removed after verification. Reload recordings for two existing browser origins (all stories seen, and mixed seen/rainbow/close-friends states) showed only the loading frame followed by the correct restored frame, with no subsequent ring changes and no layout-shift entries. First three card heights were stable at 692.25px in the 393px viewport, 601px at 320px, and 738.5px in the desktop 430px column. Inspected the second post after scrolling and checked final image loading, favicon metadata and the logo menu. No browser errors or warnings in the final check.

Validation: TypeScript check and all 48 existing model tests pass. Viewport testing in the in-app browser; no physical-phone claim.

### Cache-disabled mobile reload and wordmark refinement — November 28, 2026

- Reworked the generated lettering against the supplied wordmark. The final correction flattens B/F terminals while retaining the lighter stroke weight. PNG is 648×216, displayed in a reserved 108×36 CSS box; its preload and image URL both use v5.
- Extracted HomeHeader and kept it mounted across saved-state restoration. Previously, the startup/feed swap replaced the decoded image and caused a short second logo request when caching was disabled. The same image now survives the transition.
- Checked 393×852 and 320×568 reloads through a temporary localhost-only proxy that sent `Cache-Control: no-store` for every response and removed conditional cache headers. Resource Timing confirmed full transfers for logo and both fonts. This tests uncached browser loading at mobile dimensions; it is not physical iPhone Safari or Android Chrome testing. The in-app browser's keyboard hard-reload shortcut did not navigate, so it was not counted as a hard-reload test.
- Sampled painted frames before hydration through 2.2 seconds after readiness. Mixed seen/rainbow/Close Friends rings appeared in their restored state on their first frame, without subsequent changes. At 393px, the first four posts stayed at y=182/874.25/1566.5/2258.75 with 692.25px height. At 320px, they stayed at y=182/783/1384/1985 with 601px height. Both recorded zero layout-shift entries. Logo stayed loaded with unchanged 108×36 geometry across restoration.
- Separately reloaded the existing saved visit with two personal posts and all-seen stories: first-frame restored posts, stable positions, no ring changes or layout shifts. Verified Search → Home restores exactly one home header.
- TypeScript passed; all 48 model/gesture tests passed. Temporary audit instrumentation and the cache-disabled proxy are not shipped.
- Favicon work is paused at the user's request. The current black/white quotation-frame asset remains in place while concepts are discussed; favicon URLs remain v4.

### Sparse story tray — November 28, 2026

- Demo lineup: Mia/Jules rainbow; four viewed stories; Zoe Close Friends; two viewed; Ella rainbow; two viewed; Emma rainbow; one viewed. All positions are stable, not randomized during rendering.
- Zoe's private story is “a selfie posted to close friends right after i added my crush”; its supported DM questions answer who they added and whether they have seen it. Jules is now a public story.
- A one-time storyTrayVersion migration applies only the requested demo story visibility arrangement, including in existing browsers. It preserves personal stories, posts, conversations and other state. After that migration, viewing a story remains persistent normally.
- Repeated cache-disabled startup sampling with final v5 logo and revised lineup at 393×852 and 320×568: logo remained loaded, ring classes did not change after their first painted frame, post positions stayed fixed, zero layout-shift entries. Verified horizontal scrolling to the single green story, its content, and its viewed state after reload. No browser warnings/errors in the final test tab.
- TypeScript passed; 49 model/gesture tests passed, including one-time migration, sparse ring placement, and context-specific private-story replies. Removed the temporary browser instrumentation.

## 2026-11-28: feed review fixes and content expansion

- Added 32 situations with 384 authored editions. Total: 276 situations / 3,312 editions. Eight new themes explicitly cover thirst traps: shirtless weather updates, rear-facing outfit checks, slow-motion hair adjustments, stretching clips, pool retakes, group-chat approval, indirect second-date bids, and posed bored selfies. Their comments include affection, short reactions and friends' interruptions alongside questions.
- Mixed new material into the opening, with ordinary pets, friends and food between validation, staged lifestyle content and empty scrolling. Added story-like overanalysis, ignored messages under reel shares, hidden-like checking, ignored screen limits, AI headshots, delayed trip posts, selective financial advice, and engagement-bait links. Occasional forgotten-reel observations remain.
- Kept existing post IDs through p-2927, including the previous ten-ad block. Corrected the jeans ad's creator/viewer mismatch, the beach carousel sequence and borrowed-dog premise. Removed forced Save reminders and shortened several opening action labels.
- Used public Reddit discussions about reading intent into a story like and posting for one viewer as behavioral reference, not copied scripts: https://www.reddit.com/r/Crushes/comments/1g6yi8r and https://www.reddit.com/r/rs_x/comments/1xyd9tt/i_am_way_too_affected_by_whether_or_not_my_crush/ . Source excerpts were available in web search; direct page fetches were unavailable.
- Home media counts as read only after at least 55% is visible for 800 ms. The first root Reels queue excludes those posts and preserves ad spacing; the queue remains stable across tab switches. Merely preloading virtual cards does not mark them read.
- Sheets no longer reapply the underlying page's scroll position when their content view is unchanged. Browser history uses manual restoration while the app owns its scroll container.
- Replaced the mask favicon with a white frame containing its happy expression. Dedicated 16/32/48 PNGs and ICO, 180px touch icon, 512px app icon; cache version 8. Checked native-size previews. Wordmark display reduced from 108×36 to 99×33 with explicit dimensions retained.
- Verification: 52 model tests, TypeScript and the optimized production build passed. In the in-app browser at 393×852, a comment reply matched its post, Home returned at 2448px after a tab visit, and Likes closed at exactly 9264px without a jump. Returning to Reels retained index 6. The first root Reels queue skipped a shirtless clip just read in Home. Checked all 21 new base reels at 320×568 for action-label overlap, collision with the author row, and horizontal overflow: none. Browser console reported no warnings or errors. These were viewport checks, not physical-device Safari/Chrome tests.

## Story progress, composer stability and full interaction pass — November 28, 2026

- Replaced the favicon's continuous frame with four separate photo-corner brackets, preserving the existing smile. Exported dedicated 16/32/48px icons, the multi-size ICO, 180px touch icon and 512px app icon; bumped asset URLs to v9. Inspected the small exports at native size. Content and wordmark were unchanged in this pass.
- Fixed stale story progress fills caused by reusing imperatively animated DOM nodes. Each slide now has fresh progress nodes: completed segments are full, future segments empty, and the active segment starts at zero before paint. Returning to a slide starts its timer over. Holds, replies and covering sheets pause playback; interrupted pointer capture releases the hold. Added backward keyboard navigation.
- Reset Reel timeline transforms, seek values and carousel slides before paint when content changes. A shared playback clock clamps negative first-frame deltas and long throttled frames. Regression checks cover backward timestamps, suspension, completion and looping.
- Gave the publishing sheet a stable identity independent of its displayed title. Switching Post/Reel/Story no longer restarts sheet entry or focus handling. Preview geometry and format-tab padding stay fixed; gallery/editor transitions reset their own scroll position. At 393×852, six mode changes kept the sheet at [0,0,393,852], preview at [0,50,393,393], and tabs at [0,798,393,54]. At 320×568, changing format after scrolling the gallery reset the gallery to zero; Next opened the editor at its top.
- Found two development servers sharing the build directory, with missing vendor chunks in their logs. Stopped the extra server started by this task. Development now uses `.next-dev`, separate from production `.next`, and only one development server remains on port 3000. Verified that a production build can run while the development app remains usable. Removed a global wordmark preload that was unused on direct story/Reel routes. Disabled document auto-scroll on Privacy's return link because the app owns its scroll container.

Browser walkthrough covered Home/Following, five consecutive Reel swipes, the Friends filter, seek/pause, carousel dragging, post tags, likes lists, comments/replies/deletion, nested sheets, drag dismissal, search results and empty states, account/audio/place/tag destinations, profile tabs and relationship lists, saved collections, profile editing cancellation, profile sharing selection, highlights, dashboard, activity, About and Privacy. Publishing checks covered Post tags/location/music, carousel editing, Reel duration, and a Close Friends story with a poll and viewers. Temporary published content was deleted afterward.

Messaging checks covered inbox tabs and filters, requests, search, group-recipient selection, notes, the fictional map, conversation details and shared media, photo/voice/sticker pickers, swipe-to-reply, text editing/unsending, and simulated video-call controls. Temporary messages and the new call record were removed. Notifications opened their matching comment context. Existing user/demo content was preserved.

Playback rechecks confirmed that going backward from slide two left all first-slide fills at zero, subsequent forward navigation showed only the previous segment full, autoplay filled only the active segment, and holding/releasing kept future segments empty without negative progress. Reduced-viewport checks kept the comment input within 320×360 and the DM composer within 393×440, both at 16px input text. At 1280×720, the desktop shell remained centered at 430px with no horizontal overflow. Final browser console checks reported no errors or warnings after the Privacy return fix.

Validation: 53 model/gesture/playback tests, TypeScript and the optimized production build passed. Tests used the in-app browser at mobile and desktop viewport sizes, including reduced heights to check composer clearance. These are not physical iPhone Safari or Android Chrome keyboard tests, nor a guarantee that every possible timing or device combination has been exercised.

### Uncached mobile recheck — November 28, 2026

Rechecked at 393×852 and 320×568 through a temporary localhost-only proxy that removed conditional request headers and returned `Cache-Control: no-store` for every response. Reloaded Home and direct Reel routes. Resource Timing recorded full transfers for the wordmark, both fonts, CSS and JavaScript; this was not a normal cached reload. Temporary frame sampling began before hydration and continued for 2.4 seconds after the feed appeared.

- Both Home loads recorded zero layout-shift entries. The logo stayed 99×33. The first three post positions and story-ring classes did not change after their first rendered frame; the saved viewed-story state was restored without flashing another ring state. Neither width overflowed horizontally.
- Story checks covered forward/back taps, keyboard navigation, automatic advance, holding/releasing, covering options sheets, swiping to the next author and dragging down to dismiss. Completed bars stayed full, future bars stayed zero, and returning to the first photo reset all three bars. Autoplay filled only the active bar. No negative progress appeared.
- Sixteen Reel drags included consecutive upward swipes, backward swipes, short cancelled drags, two rapid gestures and a swipe immediately after a direct-route reload. Settled cards always returned to a zero vertical transform and an interactive state. Ordinary swipes advanced one position; short drags stayed on the same position. A second gesture during an active transition did not skip another reel. No halfway card or stuck playback was observed.
- Twelve Post/Reel/Story switches preserved the sheet, preview and format-tab geometry exactly at both sizes. After scrolling the gallery to 332px, switching format reset it to the top. Post and Reel editors opened with their caption row at y=50; the small-screen Story editor footer remained inside the viewport. Edit-text, Done and Back-to-gallery navigation worked.
- Final browser console contained no errors or warnings. No application code or copy changes were needed. The temporary proxy was stopped, its tab closed and the viewport override reset. This check used mobile browser dimensions; it did not exercise physical iPhone Safari/Android Chrome or their OS keyboards.

### Favicon face-size adjustment — November 28, 2026

Enlarged the v10 smiley moderately while retaining the four photo corners. Updated all icon exports and ICO entries; cache version is v11. The ImageGen edit prompt and source are recorded in `brand-assets.json`.

Reloaded BeFake through the temporary no-store localhost proxy and confirmed that the document advertises the v11 icon URLs. Inspected browser-rendered 16×16, 32×32 and 48×48 previews after an uncached reload, with natural dimensions matching displayed dimensions and all images decoded. Two eyes and the curved smile remain distinguishable at 16px. Console checks were clean. The available browser was the in-app browser; Chrome/Safari and their native tab strips were unavailable, so this was not a visual verification of their tab-strip favicon. Stopped the proxy and closed the temporary tab.

### Random content additions and fresh visits — November 28, 2026

Added 20 scenario families with 12 authored editions each: fake podcasts, manufactured arguments, correction bait, multipart storytimes, withheld movie titles, split-screen fiction, reaction reposts, AI fruit drama, fake doorbell footage, incomplete loops, staged vulnerability, apology recaps, shopping alternatives, street interviews, paid closeness, manifestation bait, corporate memes, AI vacations, forgettable arguments and forgettable motivation. Total: 296 families / 3,552 editions. Each family has matching captions, five action labels, a comment exchange and a shared-post DM reply. Existing catalog IDs and the separate creation templates retain their meanings.

Home, Explore and Reels share a per-document random seed. New subjects appear among the early cards; navigation keeps the same order for that visit. The scheduler separates creators and alternate takes, spaces Home and Reel ads independently, and accounts for the loop boundary. Automated checks cover 38 seeds, all catalog IDs, creator/family separation, minimum ad spacing and early inclusion of new material.

Removed saved-state loading, storage writes, the persisted schema and migrations. State, drafts, screen positions, seen posts and playback live in memory. Startup removes the previous app-owned saved-visit key. A restored Back/Forward-cache document reloads; history from an earlier visit cannot restore its modal state. Reopening an expired personal-post URL returns to Home; scripted catalog links still open their content. Updated About, Privacy and README to describe this lifecycle.

At 393×852 in the in-app browser, verified that a like, message and viewed story survive navigation during the visit, then reset after refresh. Posted a comment and liked the new fruit Reel, closed the tab and reopened its catalog link: the like reset and the comment count returned from six to five. A caption draft survived closing/reopening the composer, then returned to the template caption after refresh. Published a temporary post and refreshed its detail URL: Home opened with the personal post removed. Inspected the new Reel's actions and comments, searched its family, and scrolled the mixed Reels. Final browser logs had no errors or warnings. Temporary tabs were closed and the viewport reset.

Validation: 54 model/gesture/playback tests, TypeScript checking and the optimized production build passed. Browser checks used mobile viewport dimensions, not physical phone hardware. Static app assets may use ordinary browser HTTP caching; no visit state is saved to browser storage.

### Feed and Reel editorial walkthrough — November 28, 2026

Browsed Home and Reels in two passes at 393×852, including 25 consecutive Reels after the fixes. Opened comments and author replies on the new motivation, corporate, podcast, storytime and AI-vacation content, plus the existing morning-routine Reel. Reviewed all 20 new scenario families and their alternate text in source. This was a sample of the rendered catalog, not a manual viewing of all 3,552 editions.

- Found three adjacent thirst-trap Reels: the opening selections bypassed subject spacing. The opening now respects creator and subject separation. Thirst-trap situations have at least two other cards between them. The recurring forgettable-content premise has at least 18 intervening Home cards and 10 intervening Reels. Reserved spacing also prevents these groups from accumulating at edition ends or the catalog wrap.
- Reels excludes alternate takes of scenario families already read in Home when constructing its unread queue. Creator, repeat-premise and ad spacing are reapplied after filtering.
- Simplified forced action labels such as “forget it here,” “buying less apparently,” and “look where they aren't.” Removed repeated “catch up” wording within the apology post. Kept ordinary reactions and questions alongside the satire.
- Fixed context mismatches across variants: split-screen comments no longer assume the other video is a car; AI-vacation comments no longer assume every image is a hotel or balcony; fruit-drama comments do not assume a particular fruit; street-interview comments do not always identify a roommate. Aligned engagement-bait keywords and changed viewer-perspective variants that contradicted their creator's caption.
- Search now includes authored alternate text. Verified that “podcast” finds the fake-interviewer Reel, which previously returned no results because its opening text did not use that word.

The second walkthrough showed ordinary pets, food, work, relationships and ads between the recurring subjects. Storytime and AI-vacation comment threads matched their captions and action labels. Browser console contained no warnings or errors. Reset the viewport and closed the temporary audit tab.

Validation: all 55 model/gesture/playback tests passed, including spacing across 38 catalog seeds and unread Reel queues after 20, 50 and 100 Home cards across six seeds. TypeScript and the optimized production build passed. No physical-phone testing was performed in this review.

### Stories, DMs and notification editorial review — November 28, 2026

Read all 28 slides in the 14-person story tray at 393×852, including the bangs poll and Close Friends story. Reviewed the seeded conversations, all 296 scenario share-reply lines alongside their opening content, private photo/voice choices, creation-template replies and notification routing in source.

- Dinner-note replies now distinguish time from place. The dinner story answers a time question with its booked time. Questions attached to a shared post, story or quoted media no longer fall through to unrelated weekend plans or photo requests. Note responses check the actual recipient; the outfit's coat response applies only to its outfit slide.
- Revised 23 catalog share replies, including the fake podcast, reaction clips, concert videos, AI headshots, delayed vacation posts and saved workouts. Removed forced endings and replies that assumed the sender created someone else's post. Eight creation-template replies now address the person who actually published the post.
- Sending another edition of an already-answered scenario in the same chat produces a read receipt instead of repeating the same canned response, even after intervening messages. Group reply selection and context checks use the same responder, preventing someone from reacting to their own post as a stranger.
- Profile shares no longer add a duplicate username bubble. Text-copy controls identify text correctly. Publishing confirmations are plain, and new custom polls default to yes/no; the authored bangs poll keeps its contextual choices.
- Notifications retain their plain event wording. Follow suggestions exclude accounts already followed and show names instead of an unsupported mutual-follow claim.

Browser checks confirmed the dinner-note answer, Close Friends response, revised podcast reaction, fruit-Reel share with an added message, and a newly published graduation post's personal reply. Resharing the podcast after other conversation produced Seen with only one prior podcast response. Shared Jules's second story slide to Sam, reopened that exact slide, and sent a restaurant question: the reply arrived from Jules. A generated graduation-comment notification opened the matching comment. Profile sharing rendered one profile card without a duplicate text bubble.

Temporary posts and conversations were confined to the audit tab and cleared by refresh; the tab was closed and viewport reset. Browser console had no warnings or errors. All 56 tests passed, including creator-aware shares, repeat-response suppression, context isolation and existing notification destinations. TypeScript and production build passed; the build reported only an outdated Browserslist data warning. Testing used the in-app browser at mobile dimensions, not physical phone hardware.

### Mobile social flows and refresh reset recheck — November 28, 2026

Started from a refreshed 393×852 browser session. Shared the AI-vacation post with Jules, the fake-interviewer Reel with Sam and the side-hustle course ad with Mia. Their replies were respectively “i thought they actually went,” “is this even a full podcast?” and “i still can't tell what they're teaching.” Each referred to the shared content without treating the sender as its creator.

Voted “text me first” on Mia's bangs poll, liked that story and asked about her appointment; the reply gave Thursday. Asked Jules's dinner story “what time?” and received “we booked for 7.” Published a temporary housewarming carousel. Its three generated comments fit the occasion, and the comment notification opened that post's comment sheet. A reply remained nested under Mia's comment. The existing message notification opened Sam's conversation; the tag notification opened Mia's post with Avery in its tagged-person list.

Reloaded the temporary post's detail route. It returned to Home with the post removed and both opening rainbow story rings restored. Jules, Sam and Mia returned to their original five, three and three messages; all new shares and story replies were gone. Notifications returned to the four seeded events. The podcast's like/save controls were unselected again. Mia's story had no vote percentages, no selected reaction and an empty reply field. No browser errors or warnings were recorded.

No application changes were needed in this pass. Reset the viewport and closed the temporary tab. These were mobile-sized in-app browser checks, not physical iPhone/Android testing. This pass verified ordinary document refresh and session-state reset, not an uncached asset download.

### Fixed openings and deterministic visits — November 28, 2026

Replaced the per-visit shuffle with separate deterministic Home and Reels sequences. Removed Home-view tracking and the unread-Reel filter, so reading Home no longer changes the Reels opening. Catalog IDs, authored editions, comments and sharing context retain their meanings. The scheduler still separates creators, repeated situations, thirst traps, forgettable-content premises and ads across editions and the catalog wrap. It uses fixed editorial priorities and catalog position, with no random input.

Home starts with the photo dump, swimsuit carousel, requested candid, quick recipe, AI vacation, dog video, correction bait and paid closeness. The hotel ad is ninth. Reels starts with “another motivational reel you'll forget in 30 minutes,” shirtless weather, the fake interviewer, the cat's box, the brand trip, AI fruit drama, the drawn-out storytime and manifestation bait. The serum ad is ninth. The two openings have no shared scenario. The first two rainbow stories are now Mia's bangs and Cam's pointed songs; Zoe remains the seventh story, with the only green ring. Avery's viewers still exclude Cam.

Home pull-to-refresh now reloads the document and resets the visit instead of advancing the feed by 17 cards. Reload clears transient tab/filter choices and the search query, as well as memory-held interaction state, scroll positions, drafts and playback. Direct catalog links still resolve to their specific content; expired personal posts return to Home. Local entity IDs use a counter and timestamp instead of random suffixes. README describes the fixed-order behavior.

At 393×852, liked a Home post, read further down Home and entered Reels. Swiped through all nine opening Reels in order, with no skips or stuck transitions. Liked and saved the first Reel, replied to Cam's second song story and received “i will tell you in person.” Refreshed from Friends: the default Reels opening returned, both toggles cleared, Cam's conversation returned to its original message and the story ring returned to unseen. Swiped through the same nine Reels again and compared their text in order; it matched. All nine initial Home cards matched their earlier rendered text, including counts and captions. A submitted search query cleared on refresh. Closing the tab and reopening produced the same Home cards and first Reel.

All 56 model tests passed, including independent fresh-module ordering, exact openings, all catalog identities, repeat/ad spacing and fresh-state behavior. TypeScript and production build passed; the build reported the existing outdated Browserslist-data warning. Browser logs contained no errors or warnings. Closed both audit tabs and reset the viewport. Browser testing used mobile dimensions, not physical iPhone/Android hardware; the touch-only pull-to-refresh gesture itself was not exercised in this browser.


## Personal inbox, story ordering, and static map — 2026-11-28

The latest reference is `WhatsApp Image 2026-11-28 at 16.52.23.jpeg` in Downloads. It supersedes the earlier creator inbox reference. The personal inbox now has a centered account and compose action, Search, an Earth shortcut beside notes, and a Messages / Requests heading. Primary / General pills, the filter button, and the header overflow action are removed. All conversations remain accessible, including the existing group chat. Jules, Sam, and Mia have consistent green activity indicators in the notes row, conversation list, and thread header.

The profile setup strip and dashboard entry are removed. Search keeps its saved-post shortcut without the add-person action. Reels has two neutral, overlapping friend avatars inside the Friends tab button, including at 320px width.

Story ordering supersedes the older mixed seen/unseen lineup: all unwatched accounts come before watched ones. The fixed opening is Mia, Cam, Zoe (Close Friends), Ella, Emma, then seen accounts. A colored ring remains until the last slide has been opened; completed accounts have a gray ring in the seen group. The open viewer captures its order so marking an account seen cannot skip the next account. Refresh restores the fixed initial lineup. This is an explicit deterministic ranking choice, not a claim that the source app universally puts green rings before or after all rainbow rings.

The map uses built-in ImageGen assets listed with their exact prompts in `map-assets.json`. It has a static Chicago background, three neutral friend pins, friend search, a friend list, and a location-off indicator. No pan, zoom, real-location access, remote map dependency, or fictional/demo label. Map pins and list entries open the corresponding profile and Back returns to the map. The search field has a fixed 44px flex basis; filtering does not resize the map. The friend list scrolls on shorter screens.

References checked:
- [Map and Friends launch](https://about.fb.com/news/2025/08/new-instagram-features-help-you-connect/)
- [Map location indicators update](https://about.fb.com/news/2025/10/now-in-india-instagram-rolls-out-map-feature-to-help-people-connect-with-friends/)
- [Professional dashboard announcement](https://business.facebook.com/business/news/instagram/announcing-instagram-professional-dashboard/) — search excerpt available; full page login-blocked. Personal-account layout follows the user's latest screenshot.

Validation: 56 model tests passed, TypeScript check passed, production build passed. In the in-app browser at 393×852 and 320×568: checked partial and complete story viewing, next-account playback, Close Friends moving to seen, refresh reset, first three online friends, Requests, map search/filter/clear, profile links and Back, personal profile, Search, and Friends Reels. Map search measured 44px at both sizes; filtering preserved the map bounding box. No browser error or warning logs during those checks. These are viewport checks, not physical-device Safari/Chrome tests.

## Publishing flow and story transition — 2026-11-28

Publishing a post, reel, or story now closes the complete composer/share-sheet stack and returns to the top of Home. A compact Sharing… row displays a preview, spinner, and progress line. Posts and reels replace that row with their new Home card; stories update Your story and briefly confirm completion. The demo uses a 1.6-second in-memory sharing queue, not a network upload. Refresh cancels queued uploads and clears published media along with the rest of the visit. Duplicate submission is blocked, and completion cannot erase a newer draft.

Removed the story viewer's translucent entrance animation, which previously exposed the underlying feed immediately after publishing. Stories now open fully opaque only when selected from the tray. Your story selects the first unseen own story, including a newly published item. Shared posts open directly in the story editor and retain their original-post link. Personal poll results no longer count views as votes.

Fixed the music artwork selector being overridden by the generic person-row layout. Each 24px music icon is vertically centered inside its 46px artwork square, with 11px above and below. Selected music on photo posts is visible beside location and links to an audio page that includes the photo. Audio counts use the correct singular/plural label.

Browser checks at 393×852 and 320×568 covered post and reel publishing from Home, Reels, and profile; captions, music, tags, location, reel duration; carousel reorder/remove/add; switching Post/Reel/Story and reopening a draft; public and Close Friends stories; polls; nested Add to story; original-post links; profile grids; Back/Forward after sharing; publishing from a feed scrolled 2,272px; and refreshing during an active upload. The editor also remained usable at 393×440 with its caption focused and header Share control visible. This reduced-height check is not a physical mobile keyboard test.

The composer remained exactly 393×852 across all three format tabs. Sharing from a scrolled feed returned to scroll position zero without opening a detail screen. Story progress checks showed the future segment at scaleX(0), the completed segment at scaleX(1), and only the current segment advancing. Opening the viewer showed opacity 1 and no entrance animation. A personal poll remained at 0%/0% despite receiving views. Refresh restored the seeded feed, four notifications, no pending upload, and no personal posts. Final profile publishing returned to #home without stale profile parameters. Browser error and warning logs were empty. Reset the viewport and closed the audit tab.

Validation: all 59 model tests passed, including upload timing, duplicate prevention, metadata preservation, independent uploads, pending replies, and reset. TypeScript and the production build passed. The build still reports the existing outdated Browserslist data warning. Browser checks used the in-app browser at mobile dimensions, not physical iPhone Safari or Android Chrome.

Reference: [Meta's Reels publishing lesson](https://business-auth.facebook.com/business/learn/lessons/what-are-fb-ig-reels) supports publishing a reel into Feed and the Reels tab. The Sharing row and its timing are BeFake's implementation of the requested flow; no universal native upload duration or animation is claimed.

## Reel copy, glass composer and expanded catalog — November 28, 2026

Reviewed the catalog for descriptions of the viewer's behavior being presented as the reel itself. Reworked 35 scenario families and their alternate takes, plus their captions, actions, creator replies and sharing responses where needed. The reported manifestation reel now describes a tarot reading asking for a like in exchange for a message tonight. Other corrected subjects include AI fruit drama, story-heart dating advice, workout guides, digital detoxes and comment-section arguments. Preserved the original IDs and fixed opening sequence. Restored actual slides for the workout carousel and crying-photo pair.

Reel bubbles now have a 270px maximum width (220px on compact-height screens). The Friends tab has three neutral 22px avatars displaying J, S and M. The paused play button is centered with a 64px hit area; action bubbles hide during pause so they cannot overlap it, and return on resume. Longer reel text uses smaller type on short screens. Checked 393×852 and 320×568 layouts, normal navigation, the long fake-podcast share label, pause/resume, the revised tarot reel and its comment/creator exchange.

The latest composer reference is Downloads/WhatsApp Image 2026-11-28 at 17.16.50.jpeg. Close/back, Next/Done, story tools and publishing pills use dark translucent glass, subtle rim lighting, blur and pressed feedback. The Post/Reel/Story selector is a floating glass capsule with uppercase labels and bold selected text, matching the reference's treatment. It keeps only the three supported formats. The whole composer stays full height; its header title is centered independently of button widths.

The earlier radio-only story footer was superseded by the user's follow-up and official guidance. Your story and Close friends are direct publishing actions. The arrow opens a separate sharing sheet with audience radios and an explicit publish button. The parent composer becomes inert while that sheet is open; Escape dismisses only the sharing sheet and returns focus to its arrow. The primary publish text is “Give Zuck an update”; the compact post/reel header says “Feed Zuck.” Accessible labels retain the action and content type. Quick story buttons retain their audience labels.

Browser checks covered both direct audiences, green-badge preservation, switching formats, sheet audience selection, closing without publishing, Escape focus restoration, explicit sheet publishing and publishing a reel from the new primary button. Each publishing route returned to Home with the Sharing banner. Refresh removed personal content. At 320px, all three footer buttons fit; the final reel publish button remained reachable by scrolling, with its header equivalent visible. No browser errors or warnings were observed before the final cleanup check. These are mobile-sized in-app browser checks, not physical phone tests.

Added four sponsored families (Airbnb cabins, headphones, speakers and Italy packages) and four family-money families (car, vacation house, family company and first-class travel), each with eleven alternate versions and contextual actions/comments/DM replies. The catalog now has 304 scenarios and 3,648 editions, including seventeen ad families. Existing 20-scenario release IDs retain their stride; the new eight scenarios occupy a new block. Self-made home/car scenes are featured early without changing the nine-card openings. Tests cover deterministic ordering, ad/repetition spacing, old IDs and contextual sharing across all editions.

Generated public/meta.png with built-in ImageGen, refined its wordmark to upright geometric lettering, and exported it at 1200×630. The app's existing favicon and wordmark files are unchanged. Production HTML contains https://befa.ke/meta.png for both Open Graph and Twitter, with explicit OG dimensions and alt text. Title: BeFake. Description: Your feed, being honest for once. Prompts and source are recorded in brand-assets.json.

Validation: 59 model tests passed; TypeScript and production build passed. The build reports the pre-existing outdated Browserslist data warning.

Official behavior references:
- https://ur-pk.facebook.com/business/learn/lessons/instagram-stories — Your story publishes; the arrow opens more sharing options.
- https://about.fb.com/ja/news/2018/11/closefriends/ — tap the green star Close Friends action when publishing a story.

### Action bubbles, centered format pill, and consecutive swipes — November 28, 2026

The headphone and meal-kit ad Reel comment bubbles now read “is befake listening to me?”; the Italy-trip ad asks “did befake hear me say that?” These are the actual comment action labels. The headphone ad, shirtless-weather Reel and swimsuit carousel use “let zuck know i like this” as their Like labels. Verified the headphone bubbles and matching thread in the browser, plus the reversible Like state on the weather Reel.

The composer format selector is one 300px glass capsule that translates horizontally as Post, Reel or Story is chosen. The selected label centers at x196.5 in a 393px viewport and x160 in a 320px viewport. Dragging the capsule also changes formats; keyboard arrows, Home and End work. The sheet retains its full viewport height during changes, and reduced-motion mode removes the translation animation.

Reproduced an ignored upward drag starting on a Reel action bubble. Gesture capture now begins over controls as well as content; capture is transferred only on a drag, and the resulting click is suppressed. Upward drags on the header, caption and timeline also advance, while ordinary Like/comment taps and horizontal timeline scrubbing still work. Small incomplete pulls settle back.

Separately reproduced the user's consecutive-swipe bug: two immediate upward drags in empty space advanced only one Reel because the animation lock rejected the next pointer-down. A fresh pointer-down now synchronously commits the pending transition before starting the next gesture, so the identity-reset effect cannot erase it. Retested the exact two-drag sequence (index0 to2), then four immediate drags (2 to6), a down/up reversal (6 to5 to6), and two short drags at320×568 (6 to8). Every final panel had zero translation and no swiping/settling class. No browser errors or warnings. These checks used browser pointer drags at mobile viewport sizes, not physical-phone touch input.

All59 model tests, TypeScript and the production build passed after these changes. The build retains the existing outdated Browserslist data notice.

### macOS trackpad wheel handling — November 28, 2026

The user clarified that the failing input was a Mac trackpad, not phone touch. The previous pointer-drag checks did not exercise that path. The wheel handler consumed every event received during a slide animation and required 180ms of silence before recognizing another gesture. A second physical swipe overlapping the previous momentum tail could therefore be ignored.

Wheel recognition now separates a decaying tail from renewed acceleration, a sustained renewed impulse, direction reversal, or a pause between bursts. Gentle swipes accumulate to a 36px threshold. A recognized new gesture can finish an in-progress transition and advance from its destination, rather than being discarded or using the old index. Pointer drags still suppress concurrent wheel input; pinch-to-zoom wheel events are not intercepted.

Added six regression cases covering overlapping impulses, 120ms-separated bursts, immediate reversal, initial acceleration plus uneven momentum, gentle input/noise, and a second impulse that levels off. Four of the first five cases failed against the old handler. All 65 model tests, TypeScript validation and the production build pass after the fix. Temporary event diagnostics were removed.

In-app Chromium browser checks at 1280×900: six consecutive wheel scrolls advanced index 4 to 10, including wheel input arriving 183–200ms into an unfinished transition. An immediate up/down/up sequence landed at index 9. After a full refresh, four scrolls advanced index 0 to 4; opening, scrolling and closing Comments retained index 4, and a gentle 36px wheel event advanced to 5. At 393×852, two consecutive pointer drags advanced 5 to 7. Final panels had zero translation, no swiping/settling classes, and no console errors or warnings. Viewport override was reset and the test tab closed.

These checks use browser wheel input and simulated timing/delta traces, not a physically operated Mac trackpad or phone. The user's exact hardware gesture remains a manual confirmation; no physical-device test is claimed.

### First thirty Reels: copy walkthrough — November 28, 2026

Scrolled from Reel 1 through Reel 30 in the browser at 393×852. Opened each comment sheet and expanded its creator reply. Reviewed the visible scene, caption, all five action labels and the full comment exchange together. Then refreshed and scrolled through the edited thirty again, reopening the changed threads. Both passes reached index 29 without skipping a Reel; the final pass produced no console errors or warnings.

The recurring Like line, “tell zuck i like this,” appears at 2, 9 and 20. The Comment line, “is befake listening to me?”, appears only at 9. Kept those placements and the later occurrences from the previous request. The headphone ad remains ninth, and the forgettable motivational Reel remains first.

Moved the staged 5am routine to 7 and the extended storytime to 12, separating the two serialized-story premises that previously appeared back to back. Changed the storytime Save label so it no longer repeats the fruit-drama Save label. Removed “and doing nothing else” from the hair Reel. Corrected the car-sharing label, which treated a car bought by Dad as still belonging to Dad; clarified the bank Reel's perspective and comment action; replaced several awkward reactions/share labels; changed “read after work” to “watch after work”; and made the stretching creator's reply specific to the routine. Ordinary reactions and comments remain ordinary.

All 65 model tests pass, including creator/subject/ad spacing, deterministic ordering and the curated opening. No new scenarios or ads were added during this review.
