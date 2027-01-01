# Chalk & Code

Lessons from years of tutoring and teaching, explained on the board and then brought to life in code.

Since 2018 I have tutored and taught grade school and middle school students in math, coding (Blockly, Scratch and Python), logic and circuits (Logisim), robotics (Python on a Scribbler robot) and physics, including the invisible side of the world: electromagnetism, radio, wifi and infrared. My favourite way to teach physics has always been to write a small p5.js program with the student, then change one number and watch what happens. This repository collects those lessons and the simulations that go with them.

## What's here

```
chalk-and-code/
├── content/                  everything a learner reads (built into the site)
│   ├── index.md              home page
│   ├── map/                  clickable map of lessons and prerequisites
│   ├── tracks/               math, coding, robots, logic and circuits, physics,
│   │                         invisible world, electricity, security, study skills
│   │   └── physics/01-motion/   five lessons, each with a simulation
│   ├── sims/                 p5.js simulations, each runnable on its own
│   ├── for-tutors/           how a session runs
│   ├── for-parents-and-teachers/
│   └── credits.md
├── templates/lesson.md       the template every lesson follows
├── data/
│   ├── schema/lesson.schema.json   front matter rules
│   └── graph.json            the lesson graph (generated)
├── tools/build-indexes.mjs   checks every lesson and builds the graph
└── site/                     the site generator (Quartz 4.5.2)
```

## Reading it

- **On GitHub:** start at [content/index.md](content/index.md). Links between lessons work here too.
- **As a website:** build it (below) and open `public/index.html`, or serve it.
- **Just the simulations:** open any `content/sims/<name>/index.html` in a browser. They work offline.

## Building the site

Needs Node 22 or newer.

```sh
npm run setup   # once: installs the site generator's packages
npm run build   # checks lessons, builds the graph, builds the site into public/
npm run serve   # builds and serves at http://localhost:8080
```

## Adding a lesson

1. Copy `templates/lesson.md` into the right unit folder.
2. Fill in the front matter: `id`, `title`, `summary`, `level`, `tags`, `track`, `unit`, `prerequisites`, `sims`, `sources`.
3. Write the sections in order. Keep **The idea** short and let the sim do the work.
4. Run `npm run check`.

## Hints and wrong answers never state the answer

A learner reads a hint before answering, and reads why a wrong choice is wrong before trying again. Neither may state the answer, name the right choice, or write out the sum with the numbers in place so that only the arithmetic is left. The worked solution comes after, and it says everything.

A hint says what to look at or which method to use. The second hint goes further than the first and still leaves the last step to the learner.

Question: *42 stickers are shared equally among 6 children. How many does each child get?*

- Good: "Deal them out in rounds of 6."
- Good: "Count by 6s until you reach 42, and count your steps."
- Bad: "6 × 7." It states the answer.

Question: *You push a cart with a steady 50 N for 6 m, in the direction it moves. How much work do you do?*

- Good: "Work is force times the distance moved along the force."
- Bad: "Multiply 50 by 6." Only the arithmetic is left.

bright's `npm test` checks every banked question for this. The check reads text, so it can be wrong in both directions: a flag judged fine is recorded once with its reason, and a hint that passes can still give too much away. Read your hints as someone who does not know the answer.

## Levels

| Level | Name | Meaning |
|---|---|---|
| 0 | At rest | Never met this idea |
| 1 | Nudge | First meeting: the words and the picture |
| 2 | Rolling | Can do the standard problems |
| 3 | Accelerating | Can use it on a problem you haven't seen before |
| 4 | Orbit | Can teach it to someone else |

## Licence

Teach with it, adapt it, share it.

| What | Licence |
|---|---|
| Lessons, text, diagrams and images | [CC BY-SA 4.0](LICENSE) |
| Code: simulations (`content/sims/`), the topic map (`content/map/view/`), `tools/`, `data/schema/` | [MIT](LICENSE-CODE) |
| The Chalk & Code name | Not licensed; see [TRADEMARK.md](TRADEMARK.md) |
| Third-party parts (Quartz in `site/`, p5.js, KaTeX, cited sources) | Their own licences; see [content/credits.md](content/credits.md) |

If you reuse a lesson, credit it as "Based on Chalk & Code by Pradeep Tathineni (neon1)" with a link, keep the [NOTICE](NOTICE) file, and share your version under CC BY-SA 4.0.
