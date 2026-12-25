# Design

Orange and white, one desk, and three keys that lead to the work.

## Colour

| Token | Value | Use |
| --- | --- | --- |
| `orange` | `#ff6a13` | Hero stage, Lab background, main buttons, selected state |
| `orange-soft` | `#ffd9c0` | Frames around app screens, disabled button |
| `orange-deep` | `#b93d08` | Links on white |
| `tint` | `#fff4ec` | Quiet section background |
| `ink` | `#1b1410` | Text, and the dark bar under the desk |
| `muted` | `#5f534b` | Secondary text |
| `line` | `#ecdcd0` | Dividers |

Text on `orange` is always `ink`. White on this orange does not reach 3:1.

## Type

Geist for everything, self-hosted, with the Vietnamese subset. Geist Mono only for times and event names. Body is 17px, at most 66 characters per line.

## The keycap

The rounded key with a thick lower edge comes from the desk scene. It is used for the project picker and the Lab controls, and nowhere else. Ordinary actions use the flat orange button or an underlined link.

## Motion

- GSAP owns the camera. Scrolling through the hero moves it from three quarters, to the front, to the screen, where the real project image takes over.
- Framer Motion owns the project list and the portrait.
- The scene draws only when something changes. It loads after the text, on wide screens with a mouse. Phones and people who prefer reduced motion get a still image, and a button turns 3D on. Scrolling never moves the camera for them.

## Images

Real product screens and real logos only. Each featured image says where it came from. Diagrams and demos say they use made-up data.
