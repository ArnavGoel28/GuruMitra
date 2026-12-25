# Design system

Open `prototype/index.html` to see it applied. `prototype/tokens.css` holds the values and `prototype/art.js` draws every illustration.

## Idea

The layout, spacing and finish follow DevVerse: a fixed header with a centred search, a grouped drawer, a rounded stage, pill buttons and quiet cards. The world is a
school. **The colours come from things in it: uniform navy, school-bus yellow, brick, leaf and a clear morning sky.** The dark theme is the same school in the
evening, with lit windows and headlights.

| Colour | Job |
|---|---|
| Navy | Text and the one main action on a screen (yellow in the dark theme) |
| Bus yellow | Where you are: the current page, the current lesson, the thing to do next |
| Brick | Missing or wrong, always with words |
| Sky, brick, leaf | Illustrations only |

## Where the illustrations go

Each scene marks a moment. Working screens such as a finished worksheet or a chat have none.

| Scene | Where | What it says |
|---|---|---|
| Bus arrives, children walk to the gate, a teacher waves | Landing | This is for schools |
| Bus on a road whose stops are today's lessons | Home | Which lesson is on now |
| Student with a raised hand | Home, next task | Something needs you |
| Teacher writing on the board | While something is being made | Work is in progress |
| Teacher and students waving | Empty assistant | You can start |
| Ringing bell | Finished timetable | It worked |

Rules:

- One scene per screen, plus at most one single character.
- Characters are built from the same parts in `art.js`, so they match. Keep the mix of skin tones, hair, turbans, saris and kurtas.
- Every scene is complete when still. Reduced-motion settings turn all motion off.
- Arrivals play once. Only small movements repeat, such as a wave or a cloud. On phones the landing bus drives past repeatedly because it can't park in view.
- Never put text over buildings, people or the sun.
- Nothing animates near the crisis-support content on Wellbeing.

## Type and shape

Figtree, one 20 kB variable file. Other scripts use the device's own fonts. Headings are weight 600. Icons are Phosphor, always beside a word except for the few
standard header and composer buttons. Radii are 28px for the stage, 24px for cards, 16px inside them and full for buttons. Shadows appear only on hover and menus. No gradients or blur.

Text contrast in both themes is at least 5.1:1 and input borders at least 3.4:1, calculated from the tokens.

## States

| State | Pattern |
|---|---|
| Making | The teacher scene, a line saying what is happening, then the result as it arrives |
| Empty | One character, what will be here, and the action that fills it |
| Error | What failed and what to do, next to the thing that failed. Typed input is kept |
| Offline | A line under the page title. Actions that need a network are disabled and say why |
| Destructive | A button that names the item, such as "Delete Old Plan". The assistant can only propose it |
| Saved | A quiet line above the content |

## Not drawn yet

Library, Lesson Plans, Board Layouts, Simplify Text, Mark Work, Scan a Board, Wellbeing, sign-in, student and admin screens. They reuse these patterns.
