# Pizza Shift 3D
A self-contained WebGL proof of concept for CodeBronx Game Lab. Original block-style geometry, avatar-following camera, city scenery, lighting and interaction; no external 3D library or assets. Load index.html in a WebGL-enabled browser. No installation or external API required.
- Walk with WASD, arrows, the touch D-pad, or tap the ground. Tap the highlighted label to walk to that station; when in range press E or Interact.
- Three curriculum-based fraction missions in a single walkable 3D shop. Observe the chef’s I Do animation on a physical countertop; We Do and You Do reuse the same trays. Tap a physical pizza to add a slice, Shift-click or use the accessible minus buttons to remove one. Submit and feedback appear as in-world HUDs; there is no detached model canvas.
- Rotate the third-person camera while exploring, replay with different scenarios, and inspect anonymous session data using Evidence. The surrounding street and buildings are decorative scenery; movement is currently restricted to the shop walkway.
- The 2D version remains at /game-lab/.
- Uses open learning goals from IM K–12 Math first edition, Grade 4 Unit 3 (CC BY 4.0). The game scenarios and geometry are original. NYS alignment is pending.
- This is a public prototype. No accounts or persistent app storage; hosting access logs may exist. Do not use with real student data.
- Characters remain scripted. No multiplayer, AI backend, or production school-owned infrastructure.

## Gradual release sequence
Each station begins with three instructional phases aligned with the same objective. The learner starts at Mild, and only needs additional instruction in the difficulty where they struggle:
1. **I Do** — Time-based, replayable 3D chef modeling animates every selected or removed fraction slice and narrates the strategy. The learner cannot enter We Do until the animation finishes; this is not assessed.
2. **We Do (50% guided)** — One of two solution steps is already modeled: some equal groups, the first addend, or the original starting amount. The learner completes the remaining step. Hints are available. Reset restores the worked starting model.
3. **You Do** — Randomized orders (from the current difficulty bank) begin with an empty model and no hints. Correctness, first-attempt streaks, attempts, and action history are recorded as independent evidence, separate from guided practice.
Station completion requires passing all three difficulty checkpoints, with at least six independent first-attempt successes overall. The evidence view and JSON export distinguish guided and independent attempts; they do not claim validated mastery.

## Shop-management loop
- Independent You Do scenarios now bring a named 3D customer into the shop. Their order is only delivered after the fraction model is correct and enough dough is available.
- Each used pizza tray consumes one dough ball; practice, mistakes, and hints do not consume resources. Efficiently using the minimum number of trays adds a two-coin bonus.
- A separate pantry replenishes ingredients for three virtual coins per two dough balls. Limited emergency dough avoids bankrupting a learner's ability to continue.
- A correct independent response is logged once even if an order must wait for inventory. The player can leave for the pantry, restock, and return without re-solving.
- Each delivered order earns shop coins and reputation, and customers leave the shop after service. The physical worktop is the interactive fraction model; the chef animates and customers arrive in the same scene.
- At shift completion, use coins to install a storage rack or better oven. Upgrades appear in the 3D world and affect resource grants or revenue. Stock, coins, cumulative served customers, reputation and upgrades carry over across replayed shifts in the current browser session.
- Shop activity and instructional evidence remain separate; the exported anonymous JSON includes both. Refreshing the page resets the session, so no actual student record is stored.

## Adaptive independent checkpoints
- The three difficulty tiers progress Mild → Medium → Spicy at each of the three stations. Mild = single-step within a whole; Medium = crossing a whole-pizza boundary; Spicy = a multistep order (extra fraction after equal groups, a third guest when adding, or two cancellations when subtracting).
- Each tier requires **two consecutive fresh orders correct on the first attempt** and at least eight challenge coins. At least six independent problems are needed per station on a perfect path; there is no fixed maximum on randomized practice.
- Each tier attempt starts at six challenge coins. Its first two correct first attempts award four coins each (maximum eight earned), each incorrect submission subtracts three, and corrected submissions earn no challenge coins or streak credit. Additional first-try successes after the reward cap still count toward mastery streaks. Shop coins and inventory remain separate.
- An incorrect response resets the streak to zero. A correction can serve the customer but the next question stays at the same difficulty. Two consecutive questions missed on the first attempt, zero coins, or a completed streak below eight coins trigger targeted review. The chef demonstrates a current-tier example, We Do provides a worked step, and the learner returns to that tier with a fresh question and balance; prior passed tiers remain unlocked.
- Upon passing Mild or Medium, the next tier opens directly in You Do. A more challenging I Do and We Do are available through targeted review if needed. Spicy animations model both steps, and guided practice pre-models the first combined operation.
- Tier-specific question bags draw without replacement until the bank is exhausted, then recycle while excluding recent questions. The bank contains original positive, grade-4 like-denominator problems limited to three pizza trays; training and independent practice share the same non-repeating draw bags.
- The dashboard and JSON record difficulty, first-attempt correctness, streak before/after, change in coins, checkpoint attempts, reasons for review, and cleared stations. These configurable prototype rules are not validated mastery measures or difficulty calibrations.
- Test with `node game-lab/3d/test.cjs`.
