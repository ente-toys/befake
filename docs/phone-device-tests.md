# Physical phone verification

Status: **blocked on device access; neither platform has been tested on a physical phone.**

On November 27, 2026, host device discovery returned no connected iPhone or Android phone. The available browser tools expose viewport resizing and pointer input, but no real mobile keyboard or native mobile touch session. Plugin discovery found no suitable connected device-testing integration.

Use the current local production build, not an older deployed copy. Record the device model, OS version, browser version, keyboard, and build under test before recording results. Use the phone's software keyboard and native touch input; an external keyboard or desktop mouse is insufficient for these cases.

## Cases to run on both platforms

| Flow | Action and expected result | iPhone Safari | Android Chrome |
| --- | --- | --- | --- |
| DM keyboard | Open Jules → tap Message → type. Header, latest message, composer, and Send stay visible; page does not zoom. | Not run | Not run |
| Send | Send a disposable message. Composer keeps focus and keyboard; latest message remains above it. | Not run | Not run |
| Reading history | Scroll to earlier messages, then let a scripted reply arrive. The reading position stays put. | Not run | Not run |
| Keyboard dismissal | Dismiss via the OS, reopen, and repeat five times. No blank bottom gap, shifted header, or missing controls. | Not run | Not run |
| DM reply | Swipe a text bubble right; cancel and repeat on a shared post. Reply appears once; shared content does not open accidentally. | Not run | Not run |
| Vertical/diagonal swipes | Scroll across bubbles, including diagonal motion. No accidental reply or long-press menu. | Not run | Not run |
| Long press | Hold a message with slight finger movement. Actions open once; scrolling cancels the hold; dismissing does not reopen the keyboard. | Not run | Not run |
| Comment keyboard | Open comments → Reply → type → emoji → Post. Reply row and composer remain reachable; only the comments list scrolls to the new comment. | Not run | Not run |
| Handle and title | Drag up to expand, down to collapse, down again to dismiss. Partial drags settle without an opening animation replay. | Not run | Not run |
| Content pull | At the top of comments, pull down on text/empty space. The sheet follows. In the middle of the list, the same motion scrolls the list. | Not run | Not run |
| Reverse a pull | Start a downward content pull, reverse above its starting point, and release. The sheet returns to rest and subsequent scrolling works. | Not run | Not run |
| Interrupted gestures | During a drag, add a second finger or switch apps, then return. No translated bubble, sheet, or blocked scrolling remains. | Not run | Not run |
| Dismiss while typing | With the keyboard open, dismiss via handle, close button, and backdrop in separate attempts. Keyboard closes; underlying page works. | Not run | Not run |
| Share search/message | Search recipients → select Jules → type a share message. Recipient, field, and Send remain accessible in portrait and landscape. | Not run | Not run |
| Rotation | Rotate with a DM/comment/share field focused, then dismiss the keyboard. No overlap, stuck safe-area padding, or horizontal scrolling. | Not run | Not run |
| Browser chrome | Repeat after collapsing/revealing the address bar. UI follows the actual visible area. | Not run | Not run |
| Zoom | Pinch zoom and restore normal zoom. Zoom is not classified as a keyboard, and input/gestures work afterward. | Not run | Not run |

Remove disposable comments/messages through the app afterward. Do not clear existing browser storage as test setup.

## Remote device option

[BrowserStack Live](https://www.browserstack.com/docs/live) offers interactive real mobile browsers. Its [Local Testing connection](https://www.browserstack.com/docs/live/local-testing) can reach this checkout without publishing it. It requires an account and a local connection; neither has been established for this task. On iOS, its documented local hostname is `bs-local.com` instead of `localhost`.

## Fix found during preparation

Static inspection found that bubbled touch events from the sheet handle could reset the pointer gesture that owned that handle drag. The content listener now ignores gestures it does not own. Reversing an owned content pull resets its offset instead of leaving the sheet translated. A regression test covers ignored handle events, reversal, horizontal motion, multi-touch, and browser-owned scrolling. This test does not replace the physical-device checks above.
