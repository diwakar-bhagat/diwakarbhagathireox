# hireox design

The look and motion come from hiregram.ai, our sister company, used with permission. The words, numbers, names and product screens are hireox's own.

## The idea

A dark room with one voice in it. TARS is a cloud of particles: it starts scattered across the first screen, gathers into a sphere when it is introduced, then moves aside while the product speaks. Nothing else on the page competes with it.

## Colour

Defined in `web/app/tokens.css`. Nothing else may define a colour.

| Token | Value | Use |
|---|---|---|
| `paper` | `#000000` | Page |
| `panel` | `#0b0b0d` | Product windows |
| `paper-raised` | `#131317` | Cards, inputs |
| `ink` | `#f5f3ef` | Text, primary button |
| `ink-muted` | `#969490` | Second half of headings, descriptions |
| `rule` | `#232326` | Dividers |
| `field` | `#6e6c69` | Input borders (3:1 on every surface) |
| `steel` | `#d9d7d2` | The flat logo coin |
| `accent` | `#e8c184` | One use per screen: what TARS is pointing at |

Amber means "look here": a marked phrase, the lit part of the report, the weakest answer. It is never a button, a background or a decoration. `lib/contrast.test.ts` holds every text pair at 4.5:1.

hiregram sets muted text to 58% ink and labels to 38%. Ours is slightly brighter, and we have no 38% grey, because it fails 4.5:1.

## Type

Apple's fonts only. Each device uses its own copy, because Apple's licence doesn't allow serving them from a website. On Windows and Android the system font takes their place.

- **San Francisco** for everything. Headings are weight 600 with tight tracking. A section heading is two lines: the first in ink, the second muted. No italics.
- **SF Mono** for commands, step counters and scores that line up.

Sizes are `text-hero`, `text-title`, `text-statement` and `text-lede`, plus Tailwind's own below that.

## Layout

- Content sits in `max-w-6xl` with equal edges.
- Acts with a live panel pin on screens at least 1024 wide and 640 tall, and step as you scroll. Everywhere else they are normal stacked sections.
- One light button per screen. Everything else is glass or a link.

## Motion

| What | How | Why |
|---|---|---|
| Orb | WebGL points. Position follows scroll. | Shows who is speaking and gets out of the way |
| Coin | WebGL, one turn in 16 seconds; can be thrown | It is the logo, and it is worth picking up |
| Headings | Rise, tied to scroll, with a blur on wide screens | Marks a new act |
| Pinned acts | Steps change at scroll points; clicking a step goes to it | One idea at a time |
| Deck | 220ms, `ease-card` | The card you pick comes forward |
| Press | `scale(0.97)`, 160ms, `ease-ink` | Confirms the press |

With reduced motion the orb is still, headings don't move and every step still works. Without JavaScript or WebGL all text and links are there.
- The orb never stops on its own, so a pause button sits in the corner of the first screen (WCAG 2.2.2), where it never covers content, and again in the footer. It hides when the visitor prefers reduced motion, because the orb is already still.

### Moving names

Two rows of names on the homepage, one each way: places to find work, and open-source Y Combinator projects. They're there to be opened, so every name is a link to the place itself. They stop when pointed at, focused or paused, and stand still with reduced motion. They are not partners, and the line under them says so.

### The same speed on every screen

Screens draw 30 to 120 times a second, and a phone saving battery drops to 30. So nothing here moves "a bit per frame".

- Anything drawn by script takes the time since the last frame (`web/lib/spin.ts`, `web/lib/frames.ts`). Tests play the same motion at 30, 60, 90 and 120 Hz and compare.
- Anything drawn by CSS moves only `transform` and `opacity` on phones. The heading blur is for wide screens.
- The orb draws fewer points when frames come late, then checks that it helped. On a 30 Hz screen it doesn't, so all the points come back.
- Nothing off screen is drawn, and nothing at all in a hidden tab.
- One switch, "Pause motion", stops the coin, the orb and the moving names. It is in the first screen, under the moving names and in the footer.

## What we did not take

hiregram's testimonials, user numbers, rating, partner logos, name, logo and "Sara" are facts about hiregram. hireox shows its own, or leaves the space out. Sample interviews and reports are labelled as samples where they appear.

## Logo

A steel coin with the Hindi letter ह cut right through it: the first sound of the name, and the start of हल, "solution". The letter is written with one round pen in three strokes; the top line rises to the right and the tail flicks up. The idea of a turning coin with the mark cut out comes from bluorng, our sister company; the coin, the letter and the code are ours.

- **One source.** `web/components/site/Logo.tsx` holds the strokes and the coin's size. `web/tools/coin/coin.py` models the coin from them in Blender (`npm run build:coin`) and writes `components/coin/coin.bin`, 60 KB. A test pushes a needle through the letter to check it is really hollow.
- **Sizes.** 40px beside the name in the header, 36px in the footer, 96 to 144px in the hero (17% of the screen's height).
- **Turning.** One turn takes 16 seconds about an axis that leans 17°. It starts from rest, facing you, exactly where the flat logo was. The hero coin can be dragged and thrown: it keeps the finger's speed, then settles back, turning the way it was thrown.
- **Always readable.** A letter cut through a coin reads backwards from behind. At the instant the coin is edge-on, the far face takes over as the near one, so ह is never mirrored. Small coins turn slower while facing you and faster while they are a thin line.
- **Flat version.** Shown before the steel one loads, without WebGL, in the badge, in the sharing picture and as the app icon (on black, with a slightly heavier pen so it holds at 16px).

## Badge

"Backed by contributors", with the flat coin, on a frosted chip (`fx-frost`). On desktop it blurs the particles passing behind it. Phones get a denser fill and no blur. It never carries another organisation's mark.

## Footer light

Taken from hiregram. A soft light inside the big footer wordmark follows the pointer anywhere in the footer, fading in over 500ms and out over 250ms. Touch screens keep the plain wordmark.
