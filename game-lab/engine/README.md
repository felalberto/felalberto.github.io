# Learning City engine · Phase 4

## What changed

The production Unit 3 learner experience and two separately hosted **development previews** share one lesson player, one scoring policy, one exact math-evidence module, one HTML shell, one stylesheet and basic WebGL renderer. The main nine-unit map still opens only Unit 3. The engine lab at `/game-lab/engine-lab/` makes the non-production previews available for review.

| Layer | Responsibility |
|---|---|
| `core.js` | Curriculum contract, randomized question bags, challenge rules, ordered core IDs, optional lesson gates, pack validation |
| `player.js` | Session, I Do animation/pause/replay, We Do scaffolds, independent task/coin flow, same-tier remediation, checkpoint retries, evidence export |
| `math-evidence.js` | Deterministic exact arithmetic, equation structure and model-dependent response validators (not AI judgment) |
| `renderer.js` | Shared WebGL primitives, projection, geometry and block-style character |
| `shell.js`, `player.css` | Shared semantic controls, evidence forms, lesson selection, responsive layout |
| `../pizza-unit/curriculum.js`, `pack.js`, `world.js` | Existing 20-lesson Unit 3 content, model adapter and themed physical scene |
| `../engine-lab/preview-packs.js`, `preview-world.js` | Two original sample lesson packs with new array and fraction-strip adapters/scene |

## Adding a unit without changing player logic

1. Create a lesson manifest: stable positive integer ID (source lesson number), title, objective, proposed standard code, model kind, optional flag, source link. Keep source lesson IDs, including gaps and optional lessons inside the sequence.
2. Implement a deterministic question factory `scenario(id,tier,seed)` returning `id,tier,transfer,model,prompt,initial,guide,answer,fields,explain,signature` and model-specific metadata. Each vector has fixed length and integer components; each adapter supplies min/max, steps, labels, display values, total, demo/guidance/hint copy, and optional field decoration. Each bank needs enough distinct problems for practice and review; do not repeat a recent item unless the eligible bank is exhausted.
3. Implement `checkModel(question, values)` and construct evidence fields using the exact math-validator schema. A correct model alone or a correct written equation alone does not clear a task. Open reasoning requires later human review or a separate rubric/validator; do not claim general language assessment.
4. Use `LearningCore.createCurriculum({lessons,scenario,checkModel,E})`. Define a pack with ID, theme/NPC/copy, model adapters, section ID lists, renderer and independent checkpoint tasks. `validatePack` verifies section membership, adapter methods and checkpoint coverage; it does not validate mathematical standards or instructional effectiveness. Define tiers as Mild, Medium and Spicy. Use a scene adapter with `draw(q,values,phase,gesture)` and `onInput(index,value,'set'|'delta')` for physical model interactions. Always support keyboard/touch numeric controls when WebGL is unavailable.
5. Run scenario, validator, progression, geometry and browser tests. Keep the world locked until educator review and full unit content are ready.

## Evidence and privacy

Evidence schema v2 adds pack ID, stable lesson key, source lesson reference, component labels/values and model-versus-written-response error type; prior evidence fields remain. A recorded error type is not a diagnosis of a particular misconception. Coin wallet is cosmetic and separate from adaptive coin gate. Gate rules remain the same, including distinct first-try correct minimum across three tiers. Progress/evidence are memory-only and reset on leaving the page. No logins, external APIs, trackers or student persistence; server access logs may exist. School deployment, authentication, reporting, privacy review and teacher override remain future work.

## Acceptance tests

- `node game-lab/engine/test.cjs`: 127 unique preview tasks, two packs through same I/We/You player, penalties and remediation, 3-tier promotion, independent checkpoint retry, sequential/optional ID gates and finite geometry.
- `node game-lab/pizza-unit/test.cjs`: 5,214 unique pizza questions, 60 banks, all 18 core/2 optional lessons and 20 checkpoint items, alternate responses, review, geometry.
- `node game-lab/world/test.cjs`, `node game-lab/test.cjs`, `node game-lab/3d/test.cjs`: map access and legacy game regression.

These are synthetic automated tests; classroom effectiveness, usability, accessibility, multilingual/ELA assessment, NYS objective crosswalk and mobile-device testing remain open. The garden preview samples only part of Unit 1 lesson 1; the art preview samples part of Unit 2 lesson 7. Completion of a preview does not unlock or certify a full unit.

Studio preview uses orthographic 3D projection so same-size wholes have equal screen lengths, with correct pointer-ray intersection. Browser-script-order tests also verify that all three player pages initialize with shared global scripts.
