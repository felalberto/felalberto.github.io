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
Each station now has three distinct problems aligned with the same objective:
1. **I Do** — Time-based, replayable 3D chef modeling animates every selected or removed fraction slice and narrates the strategy. The learner cannot enter We Do until the animation finishes; this is not assessed.
2. **We Do (50% guided)** — One of two solution steps is already modeled: some equal groups, the first addend, or the original starting amount. The learner completes the remaining step. Hints are available. Reset restores the worked starting model.
3. **You Do** — A different order begins with an empty model and no hints. Correctness, attempts, and action history are recorded as independent evidence, separate from guided practice.
Station completion requires a correct You Do response. The evidence view and JSON export distinguish guided and independent attempts; they do not claim validated mastery.
