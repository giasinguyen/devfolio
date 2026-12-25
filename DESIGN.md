# Design

White ground, orange components, one desk, and four keys that lead to the work.

## Colour

| Token | Value | Use |
| --- | --- | --- |
| `orange` | `#d44500` | Buttons, selected keys, badges, marks, the step in progress |
| `orange-deep` | `#ad3700` | Links and small orange text |
| `orange-soft` | `#ffdccb` | Lines and quiet fills |
| `tint` | `#fff5ef` | The Lab, Skills and the ACCESSTRADE panel |
| `ink` | `#1f1510` | Text |
| `muted` | `#64554c` | Secondary text |

Orange never fills a section. Large orange areas felt heavy, so grounds are white or `tint` and the colour sits in things you can press or follow. Text on orange is white, and `#d44500` is the brightest orange where small white text still reaches 4.5:1. There is no second accent, not even for status.

## Order

ACCESSTRADE Global is the main job. It comes first in the hero, takes two thirds of the first row in Selected work, opens the Lab and leads Experience. Pace runs beside it, smaller.

## Type

Geist for everything, self-hosted, with the Vietnamese subset. Geist Mono only for times and event names. Body is 17px, at most 66 characters per line.

## The keycap

The key with a thick lower edge comes from the desk scene. It is used for the project picker and the Lab controls, and nowhere else. A key is a white cap with an orange mark, or an orange cap with a white mark. The marks in `public/media/marks` are the real logos traced into one colour, so a row of keys never mixes brand colours. Full-colour logos stay beside headings.

## The hero

One white stage with no panels, borders or horizon. The page is the backdrop, and the scene only adds the objects, a pool of light and their shadows. A paper disc behind the monitor and the mat under the keyboard carry the orange. The navigation bar has no edge until the hero has scrolled away. From 1280px the desk stands beside the text; below that it stands under it.

`src/scene/layout.js` decides where the desk goes for any size. The page places the still image with it and the scene places the camera with it, so one replaces the other without a jump. A test checks that the desk never touches the text.

With a mouse, a label follows the pointer and says what a click would do.

## Current jobs

A job that is current gets the `Live` badge: a solid orange pill with a pulsing dot and the words "Active now". It is the only solid pill on the site. In the hero a light also runs around its card. The length of time is counted from `start` in `src/data/profile.js`. Every entry in `jobs` counts as current.

## The desk

Aluminium, matte plastic and a felt mat, lit by soft panels defined in the scene. There are no outside model files. Moving the mouse leans the view, dragging turns it, and it settles back when released. A drag never counts as a click. The key under the pointer goes down.

## Motion

One idea runs through the site: press something and something travels.

- **Desk.** The scene starts exactly where the still image was, then a wave runs across the keyboard and the four keys are pressed in turn. Choosing a project sends another wave and sweeps the new picture across the screen. Scrolling moves the camera into the screen. GSAP owns the camera, the scene owns everything else on the desk.
- **Figures.** A request visits its three steps, two chosen sessions move from step to step, and a message hops between lanes. They play once when seen, and again when the pointer enters.
- **Lab.** Items keep their identity. The chips a client picked are the chips that land on the coach's screen, and a dot shows where a request or message is.
- **Pages.** Opening a project carries its picture to the top of the case study, in browsers with view transitions.
- **Reading.** Headings rise word by word from behind an edge, pictures are uncovered, rows fill from the left. Only two things loop: the mark on a current job, and the three dots while a message is being sent.

Curves and springs are in `src/components/ease.js`: `arrive` for things that appear, `travel` for things that move between places, `snap` for presses. DOM motion uses Framer Motion, and the first view uses CSS so it starts with the first paint.

Rules:

- Watch the mask, not the masked word. An element that starts fully clipped never counts as visible, so its animation would never start.
- Do not fade text that someone may be reading. Light up the current step instead.
- With reduced motion the scene stays still, figures show their final state and pages open without a transition.
- The scene draws only when something changes. Phones get the still image and a button that turns 3D on.

## Images

Real product screens and real logos only. Each featured image says where it came from. Diagrams and demos say they use made-up data.
