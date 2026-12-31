# Design

The site answers one question: what is next, where is it, and what do I study? Someone opening it for three seconds between classes must get the answer without learning anything first.

## Colour is status, nothing else

| Token | Hex | Meaning |
| --- | --- | --- |
| `today` | `#ffc928` | Something is today |
| `soon` | `#a9d4ff` | Something is within 7 days |
| `clear` | `#a9e6bd` | Nothing within 7 days |
| `offline` | `#d5dbe3` | The board could not be loaded |

Set once by `Shell` through `data-status` and used as `bg-status`. It fills Home's answer panel, the top bar of every page, the current tab on phones, and the phone browser's own bar. It follows upcoming work only, so one item nobody ticked off cannot hold the site yellow.

Never colour a course, a category or a button with these. Courses are told apart by name. Everything else is `ink` `#14181f`, `ink-2` `#4d5663`, `line` `#e1e5ea`, `wash` `#f2f4f7` and white.

## Type

Schibsted Grotesk throughout. Home's sentence is 36px on phones and 64px on desktop, weight 800. Page titles 32/44px, section titles 20px, text 16px, secondary text 16px in `ink-2`. Nothing below 13px. Sentence case everywhere.

## Words

- Say it like a classmate would: "Material Handling quiz 2 is today at 2:30 pm".
- Use quiz, exam, assignment, finished, due. No codes, countdown notation or theme words.
- A quiz that has been held is finished. Only something you hand in can be past its due date.
- Buttons say what opens: "Open attached file", "See it on the board".
- Empty screens say what is true and offer the next useful place.

## Layout

- Four places: Home, Schedule, Courses, Files. Do not add a fifth without removing one.
- Home on phones: status panel, then a white sheet over it with a 22px top radius. On desktop the panel takes the left 55% and the list scrolls on the right.
- Lists are rows with a hairline between them, not cards. Tapping a row opens the details in place.
- Boxes on `wash` are for empty states and course shortcuts only.
- Controls are at least 40px high; rows at least 60px.

## Motion

Rows open and close in 220ms. Nothing moves on its own. Reduced motion turns it off.

## Where things live

- `src/lib/plan.ts`: what is upcoming, late or finished; names; sentences; room and study points from Topics.
- `src/lib/dates.ts`: everything in Dhaka time.
- `src/components/portal/`: provider, shell, one view per page, shared parts.
