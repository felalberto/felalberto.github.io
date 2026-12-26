# CodeBronx Game Lab — Pizza Shift (proof of concept)
## Purpose
Validate whether instructional objectives can become interactive game actions that generate useful learning evidence. This first experiment is intentionally small: one grade, one mathematics unit, one game loop.

## Run locally
Open index.html in a modern browser. No installation, build command, APIs, credentials or network dependencies are required for gameplay. Links in the curriculum attribution footer navigate to source websites only if clicked.

## Curricular foundation
Original scenarios based on IM K–12 Math (first edition), Grade 4 Unit 3, Extending Operations to Fractions: https://im.kendallhunt.com/k5/teachers/grade-4/unit-3/lessons.html
CC BY 4.0 unless separately noted: https://illustrativemathematics.org/licensing-information/
Three sampled unit goals: whole-number groups of fractions, addition of like fractions, subtraction of like fractions. The learning goals and assessment are not a complete unit and have not yet been aligned to NYS Next Generation standards.

## Prototype architecture
- Curriculum object: source, grade, subject, mission definitions, learning goals, evidence, and scenario pools.
- Game state: session shift, mission, pizza-model quantities, submissions, hints, and completion.
- Character controller: scripted task prompts and conditional feedback; no AI inference or external agent calls.
- Scenario variation: each new shift selects a different scenario per mission from its pool.
- Assessment event model: shift, mission, prompt, submitted and expected slices, denominator, attempts, hint usage, correctness, outcome.
- Evidence view: inspect and export anonymous session events. Correct first attempts without hints are distinguished from corrected/supported responses. These observations do not establish mastery.
- Privacy: no personal details, external requests during gameplay, tracking code, cookies, persistent app state or backend. Session evidence exists only in memory until an explicit export. GitHub Pages may log access/IP addresses and is a public demo host, not a school-contained deployment.

## Hosting plan
Repository: felalberto/felalberto.github.io
Proposed path: /game-lab/
This is a standalone static page without Jekyll front matter; no changes to site layouts, styles, navigation, DNS, or CNAME should be necessary. The draft lives on a separate branch and has not been merged or published. Once approved, merge only these additions into the publishing branch, confirm the Pages build, verify https://www.codebronx.org/game-lab/ on mobile and desktop, then decide whether to add a homepage link. Do not use with real students in the public demo.

## Development roadmap
1. Playtest current three-mission loop and revise controls, accessibility, and feedback.
2. Separate curriculum configuration and mission generation from the game UI; add a schema and version IDs.
3. Prototype a second game mechanic and ELA unit to validate interchangeability.
4. Map learning objectives and evidence to NYS standards; review with educators.
5. Improve evidence rubric, transfer tasks, and teacher-facing assessment model.
6. Add bounded, testable character and mission controllers; consider local AI only when it genuinely improves learning.
7. Create a self-hostable school-contained deployment with school-controlled authentication and data retention. GitHub Pages is a demo only.
