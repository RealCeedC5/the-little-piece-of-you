# A Little Piece of You

A bilingual (Thai / English) pixel-art self-discovery story game, built with React, TypeScript and Vite.

Everything you see and hear is generated in the browser:

- **22 animated pixel scenes** are drawn with code on a 320×180 canvas and scaled up crisply.
- **8 music moods and 11 ambiences** are synthesized live with the Web Audio API. There are no audio files and nothing copyrighted.

## Play it

`docs/index.html` is a ready-built, single-file copy of the game. Open it in a browser, or turn on GitHub Pages for this repo (Settings → Pages → Deploy from a branch → `main` / `docs`).

## Run it

```bash
npm install
npm run dev            # local dev server
npm run build          # multi-file build → dist/
npm run build:single   # one self-contained index.html → dist-single/ (copy it to docs/ to update the Pages build)
```

Fonts load from Google Fonts (Pixelify Sans for Latin text, Mali for Thai). Progress autosaves to `localStorage`.

## What's inside

| | |
|---|---|
| Chapters | 20, each with an intro, an interlude, a scene transition (time of day shifts), a closing, and a pressed flower reward |
| Questions | 179 across 13 interaction types: choice, dilemma, multi-select, image, color, text, sentence completion, slider, ranking, memory polaroids, scenario, interactive object shelf, letter writing |
| Narrative | 82 passages (166 lines) in both languages |
| Mini activities | 15, all interactive: letters to younger and future self, soundtrack composer, five loves, scrapbook, dream bedroom, peaceful day, imaginary world, smile jar, box of me, garden, pixel home painter, fictional weather, bucket list, bouquet |
| Results | 12 animals, 15 flowers, 15 colors, 8 seasons, 8 weathers, 8 elements, 10 storybook worlds, 8 homes, 20 archetypes, plus hidden strengths, favorites, insights and a generated letter |
| Collection | 20 flowers, 22 hidden star fragments (10 unlock a secret scene), 20 achievements, memory journal, letters, scrapbook, places gallery |

## Architecture

```
src/
  types.ts                 shared types
  i18n/en.ts, th.ts        UI strings (type-checked so Thai can't miss a key)
  content/
    chapters.ts            chapter definitions + automatic step builder
    narratives.ts          story passages (id convention chXX.intro/inter/trans/close)
    questions/part1-4.ts   question database
    results/*.ts           result definitions (animals, flowers, colors, world, archetypes)
    collectibles.ts        flowers, star fragment messages, achievements
    activities.ts          activity list + activity content
  engine/
    store.tsx              reducer + autosave
    scoring.ts             weighted trait scoring + direct affinities
    letter.ts              bilingual personal letter generator
  audio/AudioManager.ts    procedural music, ambience, UI sounds, crossfades
  scenes/                  pixel primitives, sprites, 22 scene definitions
  components/              screens, chapter player, 13 interactions, 15 activities, journal, results
```

### Adding content without touching game logic

- **A question:** add it to a chapter array in `content/questions/partN.ts`. It joins the flow automatically. Give options `w` (trait weights) and optionally `pick` (a direct link to a result item).
- **A narrative passage:** add `n('chXX.inter', …)` to `narratives.ts`.
- **A result item:** add it to the right file in `content/results/` with a `traits` profile.
- **A chapter:** add an entry to `CHAPTERS`, a question array, narratives, and a scene in `scenes/`.
- **An activity:** add content to `activities.ts` and a component to `components/activities/index.tsx`.

### How scoring works

Every answer adds points to 12 traits: warm, curious, calm, playful, dreamy, steady, nostalgic, hopeful, brave, gentle, creative and free. Sliders weight toward either end, rankings weight by position, and text answers add the question's `textW`.

Each result item has a trait profile. Its score is how well that profile matches the player's normalized traits, plus a bonus for direct picks (for example "If you were an animal…"). The top archetype is shown alongside the next two, so nobody is reduced to a single label.

`npx esbuild scripts/validate.ts --bundle --platform=node --outfile=/tmp/v.cjs && node /tmp/v.cjs` checks every reference and simulates a full playthrough.
