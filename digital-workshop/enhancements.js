/* Workshop v2 additions. Source PD remains in curriculum.js; new scaffolds are marked adapted. */
window.workshopEnhancements={
 times:[12,15,20,35,25,15,20,25],
 bridge:[
 ["What do you already know?","Where have students used a story, image or animation to explain an idea?","The goal is meaningful use of computing, not decoration.","Ask students to explain the connection between the story and their code."],
 ["Keep the story small","Choose a moment with a clear beginning, action and outcome.","A manageable moment lets beginners focus on sequencing.","Give students a choice of meaningful narratives while keeping the same computing goal."],
 ["Plan before programming","Imagine what the audience should see during each shot.","A storyboard makes decomposition visible.","Offer sketches, text or oral planning; assess the same sequencing decisions."],
 ["From intention to code","Predict what the sprite will do before running a script.","An event starts a script; timing and sprite state determine what appears.","Model one block at a time; ask learners to narrate what changes."],
 ["Debug like a programmer","Compare what you expected with what happened.","Initialization and timing bugs are opportunities to test a hypothesis.","Ask learners to reproduce a bug, change one thing and run twice."],
 ["Extend with purpose","Choose a new feature that communicates an idea.","A backdrop, sound or costume change should serve the narrative.","Offer different extension choices while preserving the core success criteria."],
 ["Look for learning evidence","A polished animation isn't necessarily evidence of understanding.","Separate computing evidence from content evidence.","Use student explanations, storyboard and repeated tests alongside the finished animation."],
 ["Transfer to your classroom","Start from a standard or instructional goal, not a tool.","Plan a manageable task, meaningful evidence and supports.","Use flexible pathways while preserving the same learning criteria."]
 ],
 fields:[
 [["prior","Prior knowledge","What experience do you bring to storytelling or Scratch?"],["goal","Personal learning goal","What do you want to be able to do?"]],
 [["narrative","Narrative title / source","Choose the PD Cat and Fish example or a story from your classroom."],["moment","Selected story moment","Identify the setting, characters, conflict and outcome in a few sentences."],["reason","Why this moment?","Explain why this is manageable and what students can learn."]],
 [["shot1","Shot 1 · set the scene","Sprite(s), setting, intended action, relevant blocks"],["shot2","Shot 2 · next action","Action or dialogue, sprite, blocks and timing"],["shot3","Shot 3 · change","Action or costume change, blocks and timing"],["shot4","Shot 4 · response","Action or dialogue, sprites, blocks and timing"],["shot5","Shot 5 · resolution","Final action and expected behavior"]],
 [["prediction","Prediction","What should happen when the green flag is clicked?"],["code","Code decisions","Which event, motion, looks or control blocks did you use or change?"],["project","Scratch project link or saved filename","Paste a link or record the name of your locally saved .sb3 file."]],
 [["bug","Observed bug","What did you expect, and what actually happened?"],["repair","Repair and retest","What did you change? Describe two test runs."]],
 [["extension","Extension choice","Which feature will you add, and why does it support the story?"],["extensionTest","Extension evidence","How did you test the new behavior?"]],
 [["rubric","Rubric evidence","What would you look for in your own project or a student's work?"],["next","Feedback / next step","Give a specific glow and a testable next step."]],
 [["transfer","Implementation commitment","When will you use the workshop plan? What will you adapt?"]]
 ],
 headings:["Set your learning goal","Select your story","Build your five-shot storyboard","Record your programming decisions","Keep a debugging log","Plan and test an extension","Evaluate narrative and code","Prepare to teach"],
 annotations:{
 "example-script":[["green-flag","Start the script","The event starts all connected instructions."],["go-to","Set the starting position","Choose x and y so the sprite begins in the correct place."],["say","Display dialogue","A timed say block holds the dialogue before the next instruction."]],
 "bowl-empty-script":[["costume-reset","Initialize the bowl","Reset to the full costume at the beginning."],["wait","Coordinate the timing","Wait until Cat finishes the hungry line."],["switch-empty","Change appearance","Switch the same sprite to the empty costume."]],
 "repeat-example":[["repeat","Repeat the nested instructions","The loop runs the blocks inside it the specified number of times."],["say","Continue after the loop","The say block outside the loop runs only once after repetition finishes."]]
 }
};
