# Pizza Shift 3D
A self-contained WebGL proof of concept for CodeBronx Game Lab. Original low-poly geometry, camera, lighting and interaction; no external 3D library or assets. Load index.html in a WebGL-enabled browser. No installation or external API required.
- Walk with WASD, arrows, the touch D-pad, or tap the ground. Tap the highlighted label to walk to that station; when in range press E or Interact.
- Three curriculum-based fraction missions. Build 3D pizza models with slices, submit, retry or use hints, and visit the next station.
- Rotate the view, replay with different scenarios, and inspect anonymous session data using Evidence.
- The 2D version remains at /game-lab/.
- Uses open learning goals from IM K–12 Math first edition, Grade 4 Unit 3 (CC BY 4.0). The game scenarios and geometry are original. NYS alignment is pending.
- This is a public prototype. No accounts or persistent app storage; hosting access logs may exist. Do not use with real student data.
- Characters remain scripted. No multiplayer, AI backend, or production school-owned infrastructure.

## Gradual release sequence
Each station has three instructional phases aligned with the same objective:
1. **I Do** — Time-based, replayable 3D chef modeling animates every selected or removed fraction slice and narrates the strategy. The learner cannot enter We Do until the animation finishes; this is not assessed.
2. **We Do (50% guided)** — One of two solution steps is already modeled: some equal groups, the first addend, or the original starting amount. The learner completes the remaining step. Hints are available. Reset restores the worked starting model.
3. **You Do** — Five different customer orders (randomly drawn and shuffled from tiered banks) begin with an empty model and no hints. Correctness, attempts, and action history are recorded as independent evidence, separate from guided practice.
Station completion requires delivering all five orders and passing the challenge coin gate. The evidence view and JSON export distinguish guided and independent attempts; they do not claim validated mastery.

## Shop-management loop
- Independent You Do scenarios now bring a named 3D customer into the shop. Their order is only delivered after the fraction model is correct and enough dough is available.
- Each used pizza tray consumes one dough ball; practice, mistakes, and hints do not consume resources. Efficiently using the minimum number of trays adds a two-coin bonus.
- A separate pantry replenishes ingredients for three virtual coins per two dough balls. Limited emergency dough avoids bankrupting a learner's ability to continue.
- A correct independent response is logged once even if an order must wait for inventory. The player can leave for the pantry, restock, and return without re-solving.
- Each delivered order earns shop coins and reputation, and customers leave the shop after service. The physical worktop also reflects the animated fraction model.
- At shift completion, use coins to install a storage rack or better oven. Upgrades appear in the 3D world and affect resource grants or revenue. Stock, coins, cumulative served customers, reputation and upgrades carry over across replayed shifts in the current browser session.
- Shop activity and instructional evidence remain separate; the exported anonymous JSON includes both. Refreshing the page resets the session, so no actual student record is stored.

## Independent challenge gate
- Each round randomly chooses two Mild, two Medium, and one Spicy problem, then shuffles the five. Mild = single-step quantities within one whole; Medium = crossing a whole-pizza boundary; Spicy = a multistep order (extra fraction after equal groups, third guest when adding, two cancellations when subtracting).
- The independent problem banks are generated from valid grade-4 like-denominator fraction quantities and limited to three pizza trays. Questions within a round are unique; a new round avoids the previous round's problems as well as the current worked examples. The tiers are prototype instructional-design choices, not validated difficulty ratings.
- Each order displays its difficulty and round progress. The evidence view and anonymous JSON record the difficulty per attempt and the round's difficulty sequence.
- Each You Do round begins with 4 challenge coins. Each correct order earns 4 once; each incorrect submission costs 3, with a floor of zero. I Do and We Do remain unscored.
- A student must deliver all five orders and retain at least 21 challenge coins to unlock the next station. A perfect round earns 24; one mistake can still pass with 21. Two mistakes cannot pass.
- Reaching zero immediately or finishing below 12 requires a return to I Do at the same station, followed by We Do and a fresh You Do round.
- Challenge coins are distinct from the shop economy. Missing dough does not deduct challenge coins; a correct order waiting for stock is scored only once.
- Evidence records per-attempt coin changes, round balances, outcomes, and station completion. Tests: `node game-lab/3d/test.cjs`. These adjustable thresholds are prototype game rules, not validated mastery cut scores.
