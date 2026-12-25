# Design

Orange and white, one desk, and four keys that lead to the work.

## Colour

| Token | Value | Use |
| --- | --- | --- |
| `orange` | `#d44500` | Every orange surface, main buttons, selected state |
| `orange-deep` | `#ad3700` | Links on white, panels inside an orange surface |
| `orange-soft` | `#ffdccb` | Dividers and quiet frames |
| `tint` | `#fff5ef` | Quiet section background |
| `ink` | `#1f1510` | Text on white |
| `muted` | `#64554c` | Secondary text on white |

Text on orange is always white. `#d44500` is the brightest orange where small white text still reaches 4.5:1, so do not lighten it.

## Order

ACCESSTRADE Global is the main job. It comes first in the hero, takes two thirds of the first row in Selected work, opens the Lab and leads Experience. Pace runs beside it, smaller.

## Type

Geist for everything, self-hosted, with the Vietnamese subset. Geist Mono only for times and event names. Body is 17px, at most 66 characters per line.

## The keycap

The key with a thick lower edge comes from the desk scene. It is used for the project picker and the Lab controls, and nowhere else. A key is a white cap with an orange mark, or an orange cap with a white mark. The marks in `public/media/marks` are the real logos traced into one colour, so a row of keys never mixes brand colours. Full-colour logos stay beside headings.

## The desk

Aluminium, matte plastic and a felt mat, lit by soft panels defined in the scene. Shadows are soft and there are no outside model files. Moving the mouse leans the view, dragging turns it, and it settles back when released. A drag never counts as a click. The key under the pointer goes down.

## Motion

- GSAP owns the camera. Scrolling through the hero moves it from three quarters, to the front, to the screen, where the real project image takes over.
- Framer Motion owns the project list and the portrait.
- The scene draws only when something changes. It loads after the text, on wide screens with a mouse. Phones and people who prefer reduced motion get a still image, and a button turns 3D on. Scrolling never moves the camera for them.

## Images

Real product screens and real logos only. Each featured image says where it came from. Diagrams and demos say they use made-up data.
