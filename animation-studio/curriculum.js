/* Instructional source of truth. Slide citations refer to the three original PD decks. */
window.studioCurriculum = {
  originalProject: "https://scratch.mit.edu/projects/793504032/",
  assetsRoot: "assets/pd-visuals/",
  shots: [
    {id:"1",label:"Cat beside the fishbowl; fish is inside",action:"Set the scene",frame:"opening"},
    {id:"2",label:"Cat says it is hungry",action:"Add dialogue",frame:"hungry"},
    {id:"3",label:"Cat eats the fish; bowl is empty",action:"Change costume",frame:"delicious"},
    {id:"4",label:"Family member enters and tells Cat to leave",action:"Time entry and dialogue",frame:"shot-4"},
    {id:"5",label:"Cat leaves the room",action:"Move Cat out",frame:"shot-5"}
  ],
  stations: [
    {nav:"Reception",room:"Production reception",role:"Studio director",guide:"Mateo",goal:"Discover digital storytelling",source:"Day 1 · slides 6–15",
      beats:[
        {title:"Welcome — your learning objectives",text:"Welcome to CodeBronx Animation Studio! I’m Mateo, your studio director. By the end of this session, you will be able to explain the benefits of digital storytelling, sequence a storyboard for a story moment, use Scratch blocks to plan, test and debug an animation, and design a classroom activity that connects storytelling with computing. We’ll practice together as we visit each department.",ref:null,track:"opening",seconds:35},
        {title:"Welcome to the production team!",text:"Take a look at our finished Cat and Fish project. Notice how the characters, backdrop, dialogue and actions work together to tell a story.",ref:"finished-story",track:"story",seconds:14},
        {title:"What are we making?",text:"Digital storytelling combines a narrative with digital media. In Scratch, planning the story also gives us a reason to sequence, program, test and debug. You’ll learn the workflow and plan how to use it with students.",ref:"storyboard-to-stage",track:"story",seconds:10},
        {title:"Our production requirements",text:"A student project needs at least two sprites, dialogue, motion, a relevant backdrop, events, and costume changes with loops. We’ll examine these techniques as we work.",ref:"project-criteria",seconds:9}
      ],
      tasks:[{kind:"choice",q:"Which project demonstrates both storytelling and computing?",options:["A colorful backdrop with no program","A planned story moment told through programmed character actions and dialogue","A copy of an unrelated animation"],correct:1,feedback:["A backdrop alone does not show programming or a story.","Exactly. The narrative gives each programming decision a purpose.","A copied animation may show motion, but it does not demonstrate the learner’s story decisions."]}]},
    {nav:"Story",room:"Story department",role:"Story producer",guide:"Imani",goal:"Select a small story moment",source:"Day 1 · slides 25–30; Day 2 · slides 26–35",
      beats:[
        {title:"Read the original narrative",text:"A fish lives in a bowl marked “No Fishing.” The hungry cat wants to catch it. The story ends with the cat eating the fish and the family sending the cat out.",ref:"source-story",seconds:10},
        {title:"Find the moment we can animate",text:"Instead of retelling the whole narrative, we’ll animate the ending. It has a clear setting, characters, actions and dialogue. That makes it manageable for a beginning programmer.",ref:"storyboard-to-stage",seconds:9}
      ],
      tasks:[{kind:"choice",q:"Which excerpt makes the most manageable Scratch project?",image:"source-story",options:["Retell the entire story, including every earlier event","Show only the title and the No Fishing sign","Animate the ending: the cat is hungry, eats the fish, and is sent out"],correct:2,feedback:["A whole narrative adds unnecessary complexity. Start with one meaningful moment.","A sign establishes context, but offers little opportunity for the planned actions.","Correct. The selected ending contains a setting, characters, actions and dialogue."]}]},
    {nav:"Storyboard",room:"Storyboard wall",role:"Storyboard artist",guide:"Avery",goal:"Turn the story into five shots",source:"Day 1 · slides 31–34; Day 2 · slides 35–40",
      beats:[
        {title:"The original production board",text:"Here is the PD’s handwritten storyboard. Breaking the ending into smaller shots is decomposition. Each shot describes what the audience should see, and what the program must do.",ref:"storyboard",seconds:9},
        {title:"Five shots, one narrative",text:"First the fish is in the bowl. Next Cat speaks. Then the fish disappears. A family member enters and tells Cat to go away. Finally Cat leaves.",ref:"storyboard-to-stage",track:"story",seconds:12},
        {title:"Plan before coding",text:"Notice that each shot needs a decision: which sprite, where it starts, what it says or does, and when the costume or backdrop changes. Those decisions become code.",ref:"example-script",seconds:9}
      ],
      tasks:[
        {kind:"sequence",q:"Arrange the five original storyboard shots in order.",feedback:"The five shots now match the original narrative. You have a plan to program."},
        {kind:"choice",q:"To plan the shot where the fish disappears, what must we identify?",options:["The number of colors in the backdrop","The fishbowl sprite’s two costumes and when it should switch","The name of the studio director"],correct:1,feedback:["Color count is not the action you need to program.","Exactly. Match the desired visual state change to a specific sprite and time.","Focus on the sprite’s action and its timing."]}
      ]},
    {nav:"Animation",room:"Animation workstation",role:"Lead animator",guide:"Kai",goal:"Connect Scratch blocks to actions",source:"Day 1 · slides 35–38, 41–42",
      beats:[
        {title:"Inspect the Scratch editor",text:"The stage shows the story. The sprite list holds its characters and objects. The block palette supplies instructions, and the code area is where we assemble each sprite’s program.",ref:"editor",track:"opening",seconds:12},
        {title:"Meet the original sprite cast",text:"Cat is our main character. Fishbowl is a sprite with two costumes, and Elf represents the family member. We choose and position sprites based on the five storyboard shots.",ref:"cast",track:"opening",seconds:8},
        {title:"Start the cat’s first shot",text:"The green flag starts the script. Go to x and y places Cat at its starting position. The purple say block displays the hungry line for two seconds. Watch the stage as those instructions run.",ref:"example-script",track:"hungry",seconds:11},
        {title:"Change the fishbowl’s appearance",text:"The fishbowl has a full costume and an empty costume. Switching costume makes the fish disappear without replacing the whole sprite. Let’s connect the right block to that change.",ref:"bowl-empty-script",track:"eat",seconds:10},
        {title:"Use repetition when it serves the story",text:"Repeat runs the blocks inside it several times. In this separate PD example, the repeat loop makes the sprite glide, change color and play a sound ten times. Costume changes can also be repeated to animate a walk. This is distinct from the bowl’s single costume switch.",ref:"repeat-example",seconds:11}
      ],
      tasks:[
        {kind:"lab",q:"Build the start of Cat’s script: which instruction begins the sequence?",image:"example-script",options:["When green flag clicked","Switch costume to Fishbowl-a","Wait for 4 seconds"],optionRefs:["green-flag","costume-reset","wait"],correct:0,feedback:["Correct. The event launches the following position and dialogue instructions.","That changes the bowl’s appearance, not the event that begins the cat script.","A wait delays a running script; it does not start the script."],track:"opening-hungry",runLabel:"Run the cat script",success:"Cat starts in the room and displays its line."},
        {kind:"lab",q:"Which block makes the fish disappear while keeping the same bowl sprite?",image:"costume-pair",options:["Move 10 steps","Switch costume to the empty fishbowl","Switch to a new backdrop"],optionRefs:["move","switch-empty","switch-backdrops"],correct:1,feedback:["Motion changes the position, not the fishbowl’s appearance.","Yes. The Fishbowl sprite changes from full to empty. The stage stays the same.","Changing backdrops would change the setting, not the fishbowl."],track:"eat",runLabel:"Run the costume switch",success:"The same bowl now has no fish."},
        {kind:"choice",q:"In the separate loop example, when does the sprite say Hello?",image:"repeat-example",options:["Before the repeated instructions","After all ten repeats finish","During each of the ten repetitions"],correct:1,feedback:["The event starts the repeat before the say block.","Exactly. The say block is outside the repeat stack, so it runs after the ten iterations.","Only the glide, color change and sound blocks are inside the repeat."]}
      ]},
    {nav:"Debug",room:"Quality control workstation",role:"Quality control lead",guide:"Sofia",goal:"Repair three source debugging issues",source:"Day 1 · slides 39–42; Day 2 · slide 43",
      beats:[
        {title:"Take two reveals a problem",text:"Watch the bowl carefully. If the first take ends with its empty costume, the next take may start empty. The original PD asks us to restore the full costume when the green flag is clicked.",ref:"bug-on-stage",track:"bugReset",seconds:11},
        {title:"Now check the timing",text:"Two scripts run at the same time. The bowl must wait until Cat finishes the hungry line, and Cat must wait until the bowl changes before saying the fish was delicious.",ref:"debug-script",track:"bugTiming",seconds:11},
        {title:"Complete the last two shots",text:"The family member waits, glides into position, and tells Cat to go outside. Cat must wait for that line, then glide out. Let’s repair the earlier bugs and check the complete five-shot sequence.",ref:"glide-dialogue",track:"ending",seconds:10},
        {title:"Cat’s exit script",text:"Look at the actual code shown on Day 1. Cat waits for the family member, glides offstage, then hides. The wait and glide make the timing and final action match the last storyboard shot.",ref:"cat-exit-script",track:"ending",seconds:10}
      ],
      tasks:[
        {kind:"lab",q:"Bug 1a: Run both takes. How can we guarantee the fishbowl starts full?",image:"costume-reset",observeTrack:"bugReset",observeLabel:"Observe both takes",options:["Move the cat to a new backdrop","Reset to Fishbowl-a right after the green flag","Add another loop at the end"],optionRefs:["choose-backdrop","costume-reset","repeat"],correct:1,feedback:["This does not reset the bowl’s starting costume.","Yes. Initialize Fishbowl-a on every green flag.","Repeating the program without initializing still leaves the previous costume."],track:"fixedReset",runLabel:"Test two repaired takes",success:"Both takes started with a fish in the bowl."},
        {kind:"lab",q:"Bug 1b: The fish disappears while Cat is still saying it is hungry. What should change?",image:"wait",observeTrack:"bugTiming",observeLabel:"Observe the timing bug",options:["Add a wait before the bowl switches to empty","Make Cat move 10 steps faster","Remove the hungry dialogue"],optionRefs:["wait","move","say"],correct:0,feedback:["Correct. Delay the bowl’s costume change until the hungry line finishes.","Movement speed does not synchronize these two scripts.","The narrative needs this dialogue. Fix the timing instead."],track:"fixedTiming",runLabel:"Replay with the wait block",success:"The hungry line finishes before the bowl becomes empty."},
        {kind:"lab",q:"Bug 2: Cat says the fish tastes delicious before the bowl switches. Where does the wait belong?",image:"debug-script",observeTrack:"bugCat",observeLabel:"Observe Cat’s early line",options:["After Cat’s delicious line","At the end of the family member’s script","Between Cat’s hungry and delicious lines"],optionRefs:["wait","glide-dialogue","wait"],correct:2,feedback:["This wait comes too late.","That changes the family member’s timing, not Cat’s line.","Exactly. The Cat script waits for the fishbowl state change before the next line."],track:"fixedCat",runLabel:"Verify the repaired sequence",success:"The bowl changes before the delicious line; then the family enters and Cat exits."}
      ]},
    {nav:"Editing",room:"Production editing suite",role:"Production editor",guide:"Jules",goal:"Extend a story intentionally",source:"Day 3 · slides 23–35, 38",
      beats:[
        {title:"Our story is complete. What comes next?",text:"The original storyboard ends when Cat leaves the room. Suppose we want a new scene outside, where the family member follows. A new setting would help the audience understand that change.",ref:"switch-backdrops",track:"ending",seconds:10},
        {title:"See the original extension example",text:"The Day 3 deck shows the same family-member sprite in an outdoor setting. This is an optional extension, not part of the original five-shot ending. Other options include animation costumes, sound and language support.",ref:"backdrop-demo",track:"outdoor",seconds:11}
      ],
      tasks:[{kind:"lab",q:"The next scene takes place outdoors. Which extension communicates the location change directly?",image:"switch-backdrops",options:["Repeat an unrelated sound","Use a switch backdrop block at the scene change","Add ten unrelated characters"],optionRefs:["play-sound","switch-backdrops","choose-sprite"],correct:1,feedback:["A sound can support a scene, but does not clearly establish the new location.","Correct. A backdrop switch communicates the changed setting.","Extra characters would not communicate the change of setting."],track:"extension",runLabel:"Preview the extension",success:"The original room changes to the outdoor setting from the PD extension example."}]},
    {nav:"Screening",room:"Screening and education room",role:"Education specialist",guide:"Dara",goal:"Evaluate learning evidence",source:"Day 1 · slides 15–22; Day 2 · slides 44–47; Day 3 · slides 41–43",
      beats:[
        {title:"Screen the completed story",text:"Compare the finished scene with the five-shot plan. Did the program communicate the original small moment? Are the actions in the right order?",ref:"finished-story",track:"story",seconds:14},
        {title:"Look for evidence, not polish",text:"The original rubric looks at programming and Scratch script, creativity, instructions, and process or planning. We can also add content criteria. A beautiful animation alone does not show that students understood a story.",ref:"rubric",seconds:11},
        {title:"Connect reading and computing",text:"For example, the PD uses Grade 3 reading standard 3R3. Students can explain a character’s motivation using text evidence, then program the action to match their storyboard. Sharing lets learners demonstrate and explain their decisions.",ref:"project-page",seconds:10}
      ],
      tasks:[
        {kind:"choice",q:"Which evidence best assesses both reading and computing?",image:"rubric",options:["The animation has many colorful sprites","The student explains Cat’s motivation using the text and shows how programmed actions match their storyboard","The animation runs for a long time"],correct:1,feedback:["Appearance alone does not show either learning goal.","Exactly. Assess comprehension and the programming decisions with actual evidence.","Length does not establish whether students met the objectives."]},
        {kind:"choice",q:"A student’s storyboard matches the action, but the fishbowl begins empty on replay. What feedback is most useful?",options:["The artwork looks great, so the program is complete","Make the animation longer","Praise the planning, then ask the student to reset the costume and retest both takes"],correct:2,feedback:["Separate visual appeal and programming evidence.","Length will not fix the programming issue.","Correct. Specific feedback recognizes the planning and identifies a testable improvement."]}
      ]},
    {nav:"Transfer",room:"Classroom transfer lab",role:"Studio director",guide:"Mateo",goal:"Plan an accessible classroom application",source:"Day 2 · slide 50; Day 3 · slides 41–48",
      beats:[
        {title:"You are ready to design a lesson",text:"Start from a classroom learning goal. Choose a manageable narrative moment, identify the computing concept, and decide what student work will show evidence of both.",ref:"storyboard",seconds:10},
        {title:"Keep the goal, vary the support",text:"Offer a visual planning sheet, model the first block, support partner programming, or provide multilingual dialogue tools where appropriate. The goal stays the same while students have different ways to reach it.",ref:"language",seconds:10},
        {title:"Your next production",text:"Complete a short classroom plan. When you’re ready, use the optional companion production task to storyboard, code, test, share and extend your own Scratch story.",ref:"rubric",seconds:9}
      ],
      tasks:[{kind:"plan",q:"Create your classroom transfer plan"}]}
  ]
};
