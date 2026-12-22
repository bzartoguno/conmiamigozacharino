export type MercyOption = { label: string; skill: string; dc: number; yield: number; success: string; failure: string; cost?: string; holdAttack?: boolean; holdOnSuccess?: boolean };
const choices: Record<string, [string, string, string, string?, boolean?][]> = {
  Slime: [
    ["Feed it a previous catch", "The slime enjoys the treat and bounces happily in place.", "The slime ignores the offering.", "a previous catch"],
    ["Bounce with it", "The slime bounces along with you and chirps happily.", "The slime seems deeply offended by your imitation."],
    ["Attempt to pet it", "The slime makes a happy bubbling sound as you pet it.", "The slime hisses and recoils from your hand."]
  ],
  "Crab Swarm": [
    ["Offer your hand for the crabs to examine", "The crabs examine your hand with fascination, momentarily lowering their claws.", "The crabs seem unimpressed by your lack of claws and raise their pincers."],
    ["Tell the crabs that one day you will be one of them", "The crabs click twice in unison, apparently pleased by your ambition.", "The crabs seem offended that you are not already a crab. Their claws snap impatiently!"],
    ["Start a rave", "You start grooving, and the crabs join in, clicking their claws to the beat.", "Your dance moves are so terrible that the crabs raise their claws, ready to fix your funk."]
  ],
  "Tinker Crab": [
    ["Teach the crab the basics of mechanics", "The crab pauses to ponder what you have taught it.", "The crab seems more interested in brandishing its weapon than listening to your lesson."],
    ["Compliment the crab on its choice of weapon", "The crab blushes and gives a bashful little wave with its claw.", "The crab takes your compliment as an insult and grips its weapon more tightly."],
    ["Offer a weapon in exchange for peace", "You place a weapon on the ground. The crab picks it up and examines it with interest.", "The crab refuses your offer.", "a weapon"]
  ],
  "Soul Stealer Crab": [
    ["Suggest a few emo bands", "The crab agrees and clicks happily.", "The crab has heard those bands before and clearly dislikes your taste in music."],
    ["Discuss life, death, and our place in the universe", "The crab agrees with you on a few points and clicks in affirmation.", "The crab clicks in disagreement; its philosophical views clearly differ from yours."],
    ["Bare your soul", "The crab gazes into your soul and seems to recognize your potential.", "The crab seems unimpressed by your sincerity and scornful of your reluctance to fight."]
  ],
  "Anahita": [
    ["Promise not to throw trash into the ocean", "Anahita appreciates your promise to keep the ocean clean, though she knows one person's efforts cannot stop the whole tide of pollution.", "During your confession, you let slip that you flooded the sewers with Orbeez. Anahita is not pleased."],
    ["Attempt to flirt with her", "Anahita blushes at the attention and holds her attack.", "Asking a fish girl out for fish and chips turns out to be a terrible idea."],
    ["Cast a healing spell on her", "Anahita stretches her arms and rolls her shoulders. Her pained expression softens into one of relief.", "Your healing spell misses. Anahita is offended that you would waste such a life-saving gift.", "a healing spell"]
  ],
  "Duke Fishron": [
    ["Make pig sounds", "Duke Fishron pauses and oinks back at you.", "Nope, nope, nope. Judging by Duke Fishron's enraged snort, that was not the right thing to say!"],
    ["B (details pending)", "Duke Fishron seems more at ease in your presence.", "Duke Fishron remains unmoved."],
    ["Offer him a truffle", "Duke Fishron gently takes the truffle from your hand and joyfully gobbles it up.", "Duke Fishron is too enraged to pay attention to the truffle.", "a truffle"]
  ],
  "Queen Crab": [
    ["Compliment the Queen", "The Queen stands a little taller, pleased by your praise of her crustacean majesty.", "The Queen takes offense at your words. What you meant as a compliment was apparently a crustacean faux pas."],
    ["Formally bow to the Queen", "The Queen stands a little taller, pleased that you acknowledge her royal status.", "The Queen is offended, but holds her attack out of honor.", undefined, true],
    ["Kneel before the Queen", "The Queen gently taps your shoulder with a massive claw, knighting you.", "The Queen is displeased, but holds her attack out of honor.", undefined, true]
  ]
};
const skills: Record<string, string[]> = {
  Slime: ["Animal Handling", "Performance", "Animal Handling"],
  "Crab Swarm": ["Animal Handling", "Persuasion", "Performance"],
  "Tinker Crab": ["Investigation", "Persuasion", "Persuasion"],
  "Soul Stealer Crab": ["Performance", "Religion", "Persuasion"],
  "Queen Crab": ["Persuasion", "History", "Persuasion"],
  "Anahita": ["Nature", "Persuasion", "Luck"],
  "Duke Fishron": ["Deception", "Performance", "Animal Handling"]
};
const order = ["Slime", "Crab Swarm", "Tinker Crab", "Soul Stealer Crab", "Queen Crab", "Anahita", "Duke Fishron", "Kyogre", "Shadow Lugia", "Leviathan", "Primal Kyogre"];
export function mercyOptions(name: string): MercyOption[] {
  const index = order.indexOf(name);
  const base = 5 + Math.max(index, 0);
  return (choices[name] || ["A", "B", "C"].map(label => [label + " (details pending)", "The creature seems more at ease in your presence.", "The creature is unmoved."] as [string, string, string])).map(([label, success, failure, cost, holdAttack], i) => ({ label, skill: (skills[name] || ["Animal Handling", "Performance", "Persuasion"])[i], holdOnSuccess: true, dc: base + 5 * i, yield: [25, 50, 100][i], success, failure, cost, holdAttack }));
}

const departures: Record<string, string> = {
  Anahita: "Anahita gives you a polite nod and dives beneath the water.",
  "Duke Fishron": "Satisfied, Duke Fishron spreads his fins and flies away.",
  Slime: "The slime is satisfied and bounces back into the water.",
  "Crab Swarm": "The crabs lower their claws and scuttle back into the water together.",
  "Tinker Crab": "The crab lowers its weapon and scuttles back into the water.",
  "Soul Stealer Crab": "The crab gives one final, approving click and retreats into the water.",
  "Queen Crab": "The Queen dismisses the encounter and returns to the water with her subjects."
};

export function mercyOutcome(name: string, option: MercyOption, success: boolean, progress: number) {
  if (!success) return option.failure;
  if (progress < 100) return option.success;
  return option.success + " " + (departures[name] || `${name} relaxes and departs peacefully.`);
}
