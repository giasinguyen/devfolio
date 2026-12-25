# devfolio

Portfolio of **Nguyễn Trần Gia Sĩ**, Software Developer in Ho Chi Minh City.

[nguyentrangiasi.id.vn](https://nguyentrangiasi.id.vn/) · [LinkedIn](https://linkedin.com/in/giasinguyen) · [Email](mailto:giasinguyentran@gmail.com)

<img src="public/media/share.jpg" alt="Home page: name and role on the left, a 3D desk on an orange background on the right" width="900" />

## What is inside

- **3D desk** built in code with Three.js. Drag to look around, press a key to choose a project, and scroll to move into the screen.
- **Case studies** for ACCESSTRADE Global, Pace, CodeMentor (graduation project) and Chatly, each with its own address under `/work`.
- **Engineering Lab** with four simulations: a request that meets a failure, booking, access checks and the path of a message. They run in the browser on made-up data.
- **Skills** that filter the list of projects using them.

## Run it

Node.js 20 or newer.

```bash
npm ci
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Build into `dist/` |
| `npm run preview` | Serve the build |
| `npm run lint:check` | ESLint without changes |
| `npm test` | Unit tests for the Lab simulations |
| `npm run test:e2e` | Build, then browser tests in the installed Google Chrome |

## Change the content

| To change | Edit |
| --- | --- |
| Name, jobs, education, contact links | `src/data/profile.js` |
| Projects and case studies | `src/data/projects.js` |
| Technologies | `src/data/skills.js` |
| Page title, description and share text | `index.html` |

### Add a project

1. Put `name-1600.webp` and `name-800.webp` in `public/media/work`, and a logo in `public/media/logos`.
2. Add an entry to `src/data/projects.js`. Leave out any field you cannot back up.
3. List technologies in `tech` using the ids from `src/data/skills.js`. The skill filter picks them up.

An entry with a `study` list also becomes a featured project with its own page.

### Add the chibi picture

Put the file in `public/media`, then set `chibi` in `src/data/profile.js`:

```js
chibi: { src: '/media/chibi.webp', alt: 'Chibi drawing of Gia Sĩ with a laptop' },
```

The Photo / Chibi switch appears by itself, and the frame on the 3D desk follows the choice.

### Redraw generated images

After changing the desk or a featured image, start `npm run dev` and run `node scripts/capture.mjs`. It redraws the still images of the desk, the picture of this site and the share image.

## Structure

```text
src/
  data/        facts shown on the site
  components/  sections of the home page
  pages/       home, case study, not found
  scene/       the 3D desk, loaded separately
  lab/         simulations: plain state machines, their views and tests
tests/         browser tests
```

Design notes are in [DESIGN.md](DESIGN.md), product notes in [PRODUCT.md](PRODUCT.md), and the refactor plan in [docs/PORTFOLIO_PLAN.md](docs/PORTFOLIO_PLAN.md).

The contact form uses [Web3Forms](https://web3forms.com). If you reuse this code, change the key in `src/components/Contact.jsx`.
