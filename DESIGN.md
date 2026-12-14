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
| Coin | WebGL, one turn in 15 seconds; can be thrown | It is the logo, and it is worth picking up |
| Headings | Rise, tied to scroll, with a blur on wide screens | Marks a new act |
| Pinned acts | Steps change at scroll points; clicking a step goes to it | One idea at a time |
| Deck | 220ms, `ease-card` | The card you pick comes forward |
| Press | `scale(0.97)`, 160ms, `ease-ink` | Confirms the press |

With reduced motion the orb is still, headings don't move and every step still works. Without JavaScript or WebGL all text and links are there.
- The orb never stops on its own, so a pause button sits in the corner of the first screen (WCAG 2.2.2), where it never covers content, and again in the footer. It hides when the visitor prefers reduced motion, because the orb is already still.

### Moving logos

Two rows of logos on the homepage, one each way: places to find work, and open-source Y Combinator projects. They replaced the written names at the owner's request. They're there to be opened, so every logo is a link: a place to its own page, a project to its open issues on GitHub. The name shows under a logo when it is pointed at or focused, and is always there for screen readers. The rows stop when pointed at, focused or paused, and stand still with reduced motion.

- The marks belong to their owners. They are drawn white on black, so 25 brands read as one set and none looks like an accent colour. They come from each project's GitHub picture or each place's site icon and sit in `web/public/logos` as 160px squares.
- They are not partners, and the line under the rows says so. Never move them next to words like "trusted by".

### The same speed on every screen

Screens draw 30 to 120 times a second, and a phone saving battery drops to 30. So nothing here moves "a bit per frame".

- Anything drawn by script takes the time since the last frame (`web/lib/spin.ts`, `web/lib/frames.ts`). Tests play the same motion at 30, 60, 90 and 120 Hz and compare.
- Anything drawn by CSS moves only `transform` and `opacity` on phones. The heading blur is for wide screens.
- The orb draws fewer points when frames come late, then checks that it helped. On a 30 Hz screen it doesn't, so all the points come back.
- Nothing off screen is drawn, and nothing at all in a hidden tab.
- One switch, "Pause motion", stops the coin, the orb and the moving logos. It is in the first screen and in the footer, not beside the logos.

## What we did not take

hiregram's testimonials, user numbers, rating, partner logos, name, logo and "Sara" are facts about hiregram. hireox shows its own, or leaves the space out. Sample interviews and reports are labelled as samples where they appear.

## Logo

A steel coin with an engraving struck into both faces: a figure in a winged helmet with many arms, each hand holding a bundle of threads, in front of lightning and a circle of rays. The idea of a turning coin comes from bluorng, our sister company.

The artwork is Nous Research's key art for Hermes Agent. The project owner confirmed on 2026-12-14 that we have their permission to use it. The written permission isn't kept in this repository.

- **Relief.** `web/tools/coin/relief.py` gives every arm, the body, the wings, the helmet and the face its own rounded height, then adds the folds and muscles the engraver drew. It writes `volume.webp` (77 KB, the shape) and `lines.webp` (233 KB, the lines). The figure stands out by a tenth of the face's radius.
- **Struck, not stuck on.** The face is sunk below a raised rim. For each pixel the shader follows your line of sight down to the carving, so near arms cover far ones as the coin turns. Every engraved line is its own small ridge. The edge is grooved.
- **Shadow.** One lamp, low and to the left, that stays put. From each point the shader follows a line to the lamp, and whatever stands in the way throws its shadow. The shadows move as the coin turns, and soften the further they fall. A weaker light from the right keeps the coin clear of the black page.
- **Shine.** The steel mirrors a studio with three softboxes (`studio.webp`, 3 KB, our own Blender render). Hollows are darker, like old silver.
- **Movement.** bluorng's, measured on 379 filmed frames of their coin. It leans 45 degrees and the viewer circles it, looking down 43 degrees, so on screen it tumbles: it faces you, rolls on to its side, thins to its edge and comes up again, once in 15 seconds. Its middle travels round an oval, 27% of its radius sideways and 18% up and down. Both faces carry the engraving; on this path you see one of them and the edge. Only the hero coin travels, because the small ones sit beside text. Source: `web/components/coin/orbit.ts`.
- **Sizes.** 40px beside the name in the header, 36px in the footer, 96 to 208px in the hero (24% of the screen's height), large enough to see the carving. Coins under 50px, the badge and the icons show only the head, with the lines behind it smoothed away. Small coins also linger while a face is turned to you.
- **By hand.** The hero coin can be dragged and thrown: it keeps the finger's speed, then settles back, turning the way it was thrown.
- **Flat version.** Two stills of the same coin, taken by `npm run build:coin`. Shown before the steel one loads, without WebGL, in the badge, in the sharing picture and as the app icons.

## Badge

"Backed by contributors", with the flat coin, on a frosted chip (`fx-frost`). On desktop it blurs the particles passing behind it. Phones get a denser fill and no blur. It never carries another organisation's mark.

## Footer light

Taken from hiregram. A soft light inside the big footer wordmark follows the pointer anywhere in the footer, fading in over 500ms and out over 250ms. Touch screens keep the plain wordmark.
