# Design for trick GUIs

Official tricks look and behave like part of Pana. The shared design system lives in [`design/`](../design/): [`README.md`](../design/README.md) lists the components and [`DESIGN.md`](../design/DESIGN.md) says which one to pick and how; each component's README has its markup, and `studio design gallery` shows them all. A trick takes only the components it uses: `studio design <id>` writes them into `gui/design/` (`pana.css`, `pana.js`, `fonts/`, and `source.json` with the design version). Tricks built before v2 still carry the v1 theme (`design/v1/`) until the `update-design` playbook moves them. Working code for page setup, theme, navigation and loading, empty and error states is in [`studio/template/gui/`](../studio/template/gui/).

This document adds what official tricks do on top of `DESIGN.md`, in three kinds:

- **Rules** hold in every trick, official or not, because breaking them can hurt the user. Breaking one is a blocker in review.
- **Defaults** are how an official trick looks and behaves unless it has a reason not to. When you break one, say why in the pull request. A game, a canvas or an editor will break several, and that is fine.
- **Patterns** apply only when the trick has that feature (it sends as the user, acts on its own, deals with health or money). When it does, they are rules.

## Rules

1. **Outward actions need the user's OK.** Send, post, pay, delete and anything automated happen only after the user approves that exact action, or after they switched on the rule that does it. The confirm says what will go out.
2. **Secrets go in a password field, never in the clear.** A key or token is pasted in a password field of the trick; the backend verifies it on save, stores it with mode 600 and never returns, shows or logs it. In chat only through Pana's masking (`save-secret`), and the agent never echoes it; chat is logged and read back, so a secret that shows unmasked there counts as exposed.

## Defaults

- **The host owns the chrome.** Pana already shows a header with the trick's name, refresh, share, expand and close (Back when the trick has history), and on phones the chat composer sits right below the trick, with a fade of about 32px over the trick's bottom edge. Don't duplicate them: no trick-name heading, back, close, share or refresh button, no chat box. Detail views use `pushState` so the app shows Back ([Navigation](#navigation)). End scrollable content with at least 112px of bottom padding so the fade hides nothing. Toasts keep the design's place: the trick already ends above the composer.
- **Both themes, phone and any desktop width.** The theme boot script follows `?theme=`, `prefers-color-scheme` and `pana:theme` ([Page setup](#page-setup)). On a phone the trick has the full width. On desktop it starts at half of the space beside Pana's rail, which it shares with the chat; the user can drag it to about three quarters, or expand it over all that space with the chat hidden. Test the three widths (`studio shots <id> --wide`); a screen that only needs one column keeps it centered, and one with more to show (a board, a canvas, a game) uses the room.
- **One design system, taken by component.** `studio new` writes `gui/design/` with the template's components (none with `--blank`); add what a screen needs with `studio design <id> --add <name>`. Use its classes and tokens rather than a hex or palette color of your own, and never edit `gui/design/`. A change other screens could use goes into `design/` (with a new version in `design/VERSION` and `CHANGELOG.md`) and reaches each trick through the `update-design` playbook, when you choose. Screen layout goes in `app.css`. A trick with its own visual world (a game) may bring its own styles; it still follows the theme.
- **Every state is designed.** A skeleton while loading, an empty state with a next step, an error with a retry. Never a blank screen, an endless spinner or a failure shown as empty.
- **Anything the trick does can be done from chat.** The screen is a view onto Pana; someone who only chats loses nothing.
- **Input lives in the composer.** New things come from chat ("save this link"), not an Add form or a standalone text box. Editing text in place where it shows (a note, a name), search, filters, toggles and pickers are fine.
- **Core job first.** The first open already does the one thing people came for, with no carousel or setup wall; filters, history and settings sit one tap deeper. Before the first screen, name the three jobs the best apps of this kind are used for and make each one visible. Data that piles up (meals, spending) gets a visual home: a gallery, a trend, a chart.
- **Teach the main gesture.** When the core input happens in chat, the first screen says exactly what to send ("Send Pana a photo of your meal").
- **Great defaults, little config.** It works right after install; each setting is a decision you didn't make for them.
- **Least access first.** Ask for more (send, spend) when it is first needed, and say the consequence before the risky step: "Pana will be able to send messages as you" comes before Connect.
- **One primary action per group,** and one place for each thing: a setting is reached one way.
- **English on the screen by default**, human, calm and specific ([Copy](#copy)). A trick may ship its own text tables (`gui/i18n/`, as `com.pana.websites` does) and pick one only from the browser language (`navigator.languages`); English is the fallback for any other language and for any missing key. No language setting, picker or stored language: every trick follows the browser the same way (Trick Team check-in, 2026-11-17).
- **Icons from Hugeicons**, taken with `studio icon`, never drawn.

## Patterns

### When Pana sends as the user

When Pana sends from the user's account (a message, an email, a post), it ends with "Sent by <agent name>, my Pana." in English, in italics where the channel has them, the same on every channel. The trick adds it; the agent never types it. When Pana chose the words, it goes on at send time and can't be removed. When the user approved the exact words (Send on a draft), it is already in the draft and they can delete it.

### Texts the agent must send as written

The screen is English unless the browser language has a table (above); in chat Pana speaks the user's language. A text that must not be paraphrased (a promise such as "nothing goes out unless you ask", steps that name menus in another app) ships in `chat_texts.json`, one block per language (`en`, `es`, `pt-BR`), and the agent sends the block for the user's language, English for any other.

### When the trick acts on its own

Routines, rules, alerts, check-ins:

- Nothing is on until the user adds it. Show three suggestions of different kinds from the first open, and end the list with a row to make one with Pana.
- Scheduled work runs as a routine in Pana's Routines, so the user pauses it with everything else ([pana-recipes.md](pana-recipes.md#schedule-something-the-user-can-pause)).
- Configuration (connection, rules) lives on one page reached from home, in groups like Pana's Settings (the Group component): the connection status first, then what is acting right now with a Pause, then the rules in one list, Reconnect and Disconnect last (Disconnect is `pana-button--destructive` and confirms). Each rule opens a page with its on/off, Edit with Pana and Delete; never a switch, a delete button and a chevron on one row.
- Use the words Connect, Connected, Disconnect and Reconnect in every trick.

### Health, food, money and habits

These tricks can hurt someone vulnerable, so their limits live in code: the handler refuses what no prompt should talk it into (a weight-loss goal for a minor, a target under a safe floor, a routine that feeds an obsession), with a test. No streaks, badges, colors or copy that turn a bad day into a fault. When the signs show up (restriction, distress, "making up" for a day), Pana stops pushing and sends a care text from `chat_texts.json`. The screen says where the data lives and that uninstall deletes it.

### Hero illustration

The home view may open with one painted everyday object that stands for the trick's job (clock, plug, envelope): soft gouache or clay look, a transparent WebP shown at 128 × 128px, centered, `alt=""`. Optionally one display-font line and one muted sentence under it. Home only.

### Detail pages

A detail page starts like the row that opened it: the same title and details, in the same order. A row may show them short on its trailing edge (`Sun`, `0/3`); the page says them in words. Its actions (More, previous and next) sit top right; the item's main action sits in its action bar at the bottom right.

## Page layout

How Pana's own screens (Routines, Circle) lay out a page; the template's `app.css` has it.

- For lists, settings and detail pages: one column, `max-width: 624px`, centered; 16px sides on phones and 32px from 600px up, 24px on top, 112px at the bottom.
- Sections 24px apart: a Group (`pana-group__label`, then its `pana-group__card`), a contained List or one Card. Everything else sits inside a group, a card or a button, not loose on the page background.
- Boards, canvases, editors and games may use the whole width: the 624px column is for reading, not a limit on the trick.
- A list ends with its action: one primary button after the group, or a "New …" row that hands over to chat.

## Page setup

```html
<script>/* theme boot: see template */</script>
<link rel="stylesheet" href="design/pana.css">
<link rel="stylesheet" href="app.css">
<script src="design/pana.js"></script>
…
<script type="module">
  import { Trick } from '{{CP_BASE_URL}}/sdk/trick.v3.js';
  import { start } from './app.js';
  start(Trick({ id: location.pathname.split('/')[2] }));
</script>
```

- `{{CP_BASE_URL}}` is replaced only in HTML files ([tricks.md](tricks.md#control-plane-and-design)), so the SDK import stays inline and `app.js` exports `start(trick)`. Never copy `trick.v3.js` into a trick. The fonts come with the design (`gui/design/fonts/`, loaded by `pana.css`).
- The theme boot script goes in the head before the stylesheets: read `?theme=`, fall back to `prefers-color-scheme`, set `data-theme` on `<html>`, listen for `pana:theme`, and post `pana:theme-request`.

## Navigation

Opening a distinct view (a person, an item's details) is navigation, not rendering:

1. `history.replaceState` to save the current view (filters, scroll, focus).
2. `history.pushState` with the destination's state, then render it.
3. On `popstate`, render from `history.state` only; never push or call Back from there.

The SDK reports history to the app, which shows its Back button. Back must restore the list with its filters, scroll position and focus. A modal choice is not a page. The template's `app.js` implements this.

## Copy

Say what the person gets, not how it is built.

| Moment | Avoid | Write |
|---|---|---|
| Button | OK · Submit · Confirm | Delete routine · Connect Gmail |
| Empty | No data found. | No routines yet. Ask Pana: "Every morning, summarize my inbox." |
| Error | Error 500: handler failed | Couldn't load your routines. Try again |
| Confirm | Are you sure? | Delete "Weekly review"? Pana will stop running it. |
| Internals | GUI · manifest · handler · API | this page · your account |

Short (a title and one sentence; more belongs in chat), specific (names, numbers, times), calm (no exclamation marks, no blame).

## Before calling it done

Run `studio shots <id>` and check the two rules (outward actions behind a confirm, secrets in a password field), then the defaults: no duplicated chrome, light and dark at phone and desktop width (`--wide` for the wider desktop widths), the app's Back restores the list, loading, empty and error states, and an untouched `gui/design/`.
