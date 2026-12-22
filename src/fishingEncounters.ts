import { tribeWillsWeapons } from "./New Inventory/tribeWillsWeapons";
import type { Item } from "./types";

type Save = { name: string; dc: string; damage: string; effect: string; detail?: string };
type Strike = { name: string; bonus: number; damage: string; effect: string; onHit?: Save };
type Move = { name: string; strikes: Strike[] };
export type Enemy = {
  name: string; image: string; type: string; cr: number; hp: number; ac: number;
  speed: string; scores: number[]; defenses: string; trait: string;
  moves: Move[]; special?: Save; weapon?: Item; legendary?: Save; legendaryStrike?: Strike;
  advantageBelow?: number;
};

function strike(name: string, bonus: number, damage: string, effect = ""): Strike {
  return { name, bonus, damage, effect };
}

function move(attack: Strike, count = 1): Move {
  return { name: attack.name, strikes: Array(count).fill(attack) };
}

// Only inventory entries with a standard damage roll can be used in combat.
const equipment = tribeWillsWeapons.items.flatMap(item => {
  const match = item.description?.match(/STR \+ (\d+d\d+), (Bludgeoning|Slashing|Piercing)\b/i);
  if (!match) return [];
  return [{ item, attack: move(strike(item.name, 7, match[1] + "+4 " + match[2].toLowerCase())) }];
});

export function equip(enemy: Enemy): Enemy {
  if (enemy.name !== "Tinker Crab" || enemy.weapon) return enemy;
  const choice = equipment[Math.floor(Math.random() * equipment.length)];
  return { ...enemy, weapon: choice.item, moves: [choice.attack] };
}

export const encounters: Enemy[] = [
  {
    name: "Shadow Lugia", image: require("./images/Fishing/FishFightShadowLugia.gif"), type: "Huge monstrosity", cr: 19,
    ac: 21, hp: 315, speed: "20 ft, fly 120 ft, swim 80 ft", scores: [26,18,24,18,22,20],
    defenses: "Dex +10, Wis +12, Cha +11 • Resists cold and psychic • Immune to necrotic and frightened",
    trait: "Shadow Sky. At the start of each of Lugia’s turns, enemies within 20 ft take 7 (2d6) necrotic damage.",
    moves: [move(strike("Wing Strike", 14, "3d8+8 bludgeoning, 2d8 necrotic", "Reach 15 ft."), 2),
      move(strike("Shadow Rush", 14, "5d10+8 bludgeoning, 3d8 necrotic", "Reach 10 ft. You’re pushed 15 ft.")),
      move(strike("Shadow Wing", 14, "6d8+8 necrotic", "Range 90 ft. You can’t take reactions until your next turn."))],
    special: { name: "Shadow Blast", dc: "DC 20 Dex", damage: "16d8 necrotic", effect: "You’re pushed 30 ft." },
    legendary: { name: "Shadow Down", dc: "DC 19 Wis", damage: "", effect: "You lose 2 AC until the end of Lugia’s next turn. This cannot stack." }
  },
  {
    name: "Slime", image: require("./images/Fishing/FishFightSlime.gif"), type: "Small ooze", cr: 2,
    ac: 12, hp: 45, speed: "20 ft, climb 20 ft, swim 20 ft", scores: [14,10,16,1,6,2],
    defenses: "Con +5 • Resists acid • Immune to prone and blinded • Blindsight 60 ft",
    trait: "Amorphous. Can squeeze through a 1-inch gap. A creature that touches the slime takes 3 (1d6) acid once per turn.",
    moves: [move(strike("Pseudopod", 4, "1d6+2 bludgeoning, 2d6 acid", "Reach 5 ft. You’re grappled (escape DC 12) until the slime hits another target."))],
    special: { name: "Bouncing Blob", dc: "DC 13 Dex", damage: "4d6 acid", effect: "You fall prone." }
  },
  {
    name: "Duke Fishron", image: require("./images/Fishing/FishFightDukeFishron.gif"), type: "Huge monstrosity", cr: 17,
    advantageBelow: 55,
    ac: 19, hp: 270, speed: "10 ft, fly 90 ft, swim 100 ft", scores: [24,22,22,8,16,14],
    defenses: "Str +13, Dex +12, Con +12 • Resists lightning and cold • Immune to prone",
    trait: "Vanishing Rush. At 54 HP or fewer, teleport up to 60 ft before each bite and attack with advantage.",
    moves: [move(strike("Bite", 13, "3d12+7 piercing, 2d8 thunder", "Reach 10 ft."), 2)],
    special: { name: "Sharknado", dc: "DC 19 Str", damage: "8d8 slashing", effect: "You’re pulled to the center.", detail: "The vortex lasts 3 rounds. Repeat the save at the start of each turn inside." },
    legendary: { name: "Bubble Burst", dc: "DC 18 Dex", damage: "3d8 thunder", effect: "You’re pushed 10 ft." }
  },
  {
    name: "Anahita", image: require("./images/Fishing/FishFightAnahita.gif"), type: "Medium fey", cr: 14,
    ac: 18, hp: 195, speed: "30 ft, fly 50 ft, swim 80 ft", scores: [14,22,18,16,18,24],
    defenses: "Dex +11, Wis +9, Cha +12 • Immune to cold and charmed",
    trait: "Ice Shield. Starts with 35 temporary HP. The shield reforms once when Anahita drops below half HP.",
    moves: [move(strike("Ice Lance", 12, "3d8+7 cold", "Range 90 ft. Your speed drops by 10 ft until Anahita’s next turn."), 3)],
    special: { name: "Siren Song", dc: "DC 20 Wis", damage: "8d8 psychic", effect: "You’re charmed until the end of Anahita’s next turn." },
    legendaryStrike: strike("Water Spear", 12, "3d8 piercing", "Range 60 ft. You can’t take reactions until your next turn.")
  },
  {
    name: "Leviathan", image: require("./images/Fishing/FishFightLeviathan.gif"), type: "Gargantuan monstrosity", cr: 21,
    ac: 21, hp: 390, speed: "20 ft, swim 100 ft", scores: [30,12,28,8,20,16],
    defenses: "Str +17, Con +16, Wis +12 • Resists cold and thunder • Immune to prone and restrained",
    trait: "Ramming Charge. Below 156 HP, moving 30 ft straight toward a target adds 22 (4d10) bludgeoning to the next bite that turn.",
    moves: [{ name: "Bite and Tail Sweep", strikes: [
        strike("Bite", 17, "6d10+10 piercing", "Reach 15 ft."),
        { ...strike("Tail Sweep", 17, "4d10+10 bludgeoning", "Reach 25 ft."), onHit: { name: "Tail Sweep", dc: "DC 22 Str", damage: "", effect: "You fall prone." } }
      ] }],
    special: { name: "Armor Crunch Meteors", dc: "DC 22 Dex", damage: "12d10 bludgeoning", effect: "You lose 2 AC until the end of Leviathan’s next turn." },
    legendary: { name: "Undertow", dc: "DC 22 Str", damage: "4d6 bludgeoning", effect: "You’re pulled 15 ft closer." }
  },
  {
    name: "Kyogre", image: require("./images/Fishing/FishFightKyogre.gif"),
    type: "Gargantuan monstrosity", cr: 18, hp: 300, ac: 20,
    speed: "fly 60 ft, swim 120 ft", scores: [26,14,24,16,22,20],
    defenses: "Resists cold and lightning • Immune to prone",
    trait: "Drizzle. Heavy rain obscures vision beyond 60 ft.",
    moves: [
      move(strike("Hydro Pump", 14, "9d8+8 bludgeoning", "Range 100 ft. You’re pushed 20 ft.")),
      move(strike("Thunder", 14, "8d10 lightning", "Range 120 ft.")),
      move(strike("Ice Beam", 14, "8d8+8 cold", "Range 90 ft. Your speed is halved until your next turn."))
    ],
    special: { name: "Water Spout", dc: "DC 20 Dex", damage: "14d8 bludgeoning", effect: "" },
    legendary: { name: "Riptide", dc: "DC 20 Str", damage: "4d6 bludgeoning", effect: "You’re pulled 15 ft." }
  },
  {
    name: "Primal Kyogre", image: require("./images/Fishing/FishFightPrimalKyogre.gif"),
    type: "Gargantuan monstrosity", cr: 22, hp: 410, ac: 22,
    speed: "fly 60 ft, swim 120 ft", scores: [30,16,28,18,24,22],
    defenses: "Resists cold and lightning • Immune to prone",
    trait: "Primordial Sea. Heavy rain extinguishes nonmagical flames within 120 ft.",
    moves: [
      move(strike("Hydro Pump", 17, "12d8+10 bludgeoning", "Range 100 ft. You’re pushed 20 ft.")),
      move(strike("Thunder", 17, "10d10 lightning", "Range 120 ft.")),
      move(strike("Ice Beam", 17, "10d8+10 cold", "Range 90 ft. Your speed is halved until your next turn."))
    ],
    special: { name: "Origin Pulse", dc: "DC 22 Dex", damage: "18d8 bludgeoning", effect: "" },
    legendary: { name: "Riptide", dc: "DC 22 Str", damage: "4d6 bludgeoning", effect: "You’re pulled 15 ft." }
  },
  {
    name: "Crab Swarm", image: require("./images/Fishing/FishFightCrabSwarm.gif"),
    type: "Medium swarm of beasts", cr: 3, hp: 12, ac: 10,
    speed: "30 ft, swim 30 ft", scores: [16,14,16,8,12,8],
    defenses: "Resists slashing", trait: "Swarm. Every damaging hit this swarm survives below 6 HP summons another swarm, with no spawn limit. No loot.",
    moves: [move(strike("Pincer", 5, "1d6 piercing"))]
  },
  {
    name: "Queen Crab", image: require("./images/Fishing/FishFightQueenCrab.gif"),
    type: "Large monstrosity", cr: 11, hp: 180, ac: 19,
    speed: "30 ft, swim 30 ft", scores: [22,14,16,8,12,8],
    defenses: "Resists slashing", trait: "Royal Carapace. Immune to forced movement while standing still. Summons two crabs below 75%, 50% and 25% HP. Her allies drop double loot and fall when she does.",
    moves: [move(strike("Pincer", 10, "3d8+6 bludgeoning", "Reach 5 ft."), 2)],
    special: { name: "Tidal Slam", dc: "DC 17 Str", damage: "8d8 bludgeoning", effect: "You fall prone." }
  },
  {
    name: "Soul Stealer Crab", image: require("./images/Fishing/FishFightSoulStealerCrab.gif"),
    type: "Large monstrosity", cr: 9, hp: 12, ac: 10,
    speed: "30 ft, swim 30 ft", scores: [20,14,16,8,12,8],
    defenses: "Resists slashing", trait: "Soul Anchor. Immune to being frightened.",
    moves: [move(strike("Soul Steal", -6, "999 necrotic"))]
  },
  {
    name: "Tinker Crab", image: require("./images/Fishing/FishFightTinkerCrab.gif"),
    type: "Large monstrosity", cr: 5, hp: 85, ac: 16,
    speed: "30 ft, swim 30 ft", scores: [18,14,16,8,12,8],
    defenses: "Resists slashing", trait: "Insulated Shell. Resists lightning.",
    moves: []
  },
];

function die(sides: number) {
  return 1 + Math.floor(Math.random() * sides);
}

function rollToHit(attack: Strike, label: string, advantage = false) {
  const dice = advantage ? [die(20), die(20)] : [die(20)];
  const roll = Math.max(...dice);
  const total = roll + attack.bonus;
  const note = roll === 1 ? " (natural 1, automatic miss)" : roll === 20 ? " (natural 20, critical hit)" : "";
  const detail = advantage ? " with advantage (" + dice.join(", ") + ")" : "";
  return {
    attack, total, critical: roll === 20,
    text: label + " · To hit" + detail + ": " + roll + (attack.bonus < 0 ? " − " : " + ") + Math.abs(attack.bonus) + " = " + total + note,
    result: roll === 1 ? "The attack misses you. You take no damage." : roll === 20 ? "You take " + rollDamage(attack, true) : ""
  };
}

function rollDice(count: number, sides: number) {
  return Array.from({ length: count }, () => die(sides));
}

export function rollDamage(attack: Strike, critical: boolean) {
  if (/^\d+ /.test(attack.damage)) return attack.damage + " damage.";
  let total = 0;
  const parts = attack.damage.split(", ").map(part => {
    const [formula, type] = part.split(" ");
    const [count, sides, bonus = 0] = formula.split(/[d+]/).map(Number);
    const dice = rollDice(count, sides);
    const amount = dice.reduce((sum, value) => sum + value, bonus);
    total += amount;
    return type + " (" + dice.join(" + ") + (bonus ? " + " + bonus : "") + ") = " + amount;
  });
  return (critical ? (total * 2) + " damage (" + total + " × 2)" : total + " damage") + " · " + parts.join(" · ") + ". " + attack.effect;
}

export function savingThrow(save: Save) {
  const [formula, type] = save.damage.split(" ");
  const [count, sides] = formula.split("d").map(Number);
  const total = formula ? rollDice(count, sides).reduce((sum, value) => sum + value, 0) : 0;
  const text = save.name + " · " + save.dc + " save" + (total ? " · " + total + " " + type + " damage" : "");
  return { ...save, text, total, result: "" };
}

export function saveResult(save: ReturnType<typeof savingThrow>, success: boolean) {
  const amount = success ? Math.floor(save.total / 2) : save.total;
  const damage = save.total ? "You take " + amount + " damage. " : "";
  return success ? "Saved! " + (damage || "You avoid the effect.") : "Failed. " + damage + save.effect;
}

const attackDescriptions: Record<string, string> = {
  "Wing Strike": "sweeps its wings at you twice!",
  "Shadow Rush": "charges straight at you, trailing shadows!",
  "Shadow Wing": "sends a blade of shadow flying toward you!",
  "Pseudopod": "lashes a sticky tendril at you!",
  "Bite": "lunges at you, snapping its jaws twice!",
  "Ice Lance": "hurls three lances of ice at you!",
  "Bite and Tail Sweep": "snaps at you, then swings its tail at your legs!",
  "Hydro Pump": "fires a jet of water at you!",
  "Thunder": "calls down a bolt of lightning over your head!",
  "Ice Beam": "aims a freezing beam at you!",
  "Pincer": "snaps at you with its claws!",
};

export function enemyTurn(enemy: Enemy, hp: number, ready: boolean, damage: number) {
  enemy = equip(enemy);
  const available = !!enemy.special && (ready || die(6) >= 5);
  const choice = Math.floor(Math.random() * (enemy.moves.length + Number(available)));
  const selected = available && choice === 0 ? undefined : enemy.moves[choice - Number(available)];
  const saves = selected ? [] : [savingThrow(enemy.special!)];
  const action = selected
    ? enemy.name + " " + (attackDescriptions[selected.name] ?? "attacks you with " + selected.name + "!")
    : enemy.name + " unleashes " + enemy.special!.name + "!";
  const rolls = selected?.strikes.map((attack, i) =>
    rollToHit(attack, attack.name + " " + (i + 1), hp < (enemy.advantageBelow ?? 0))) ?? [];
  let legendary = "";
  if ((enemy.legendary || enemy.legendaryStrike) && Math.random() < .3) {
    if (enemy.legendaryStrike) {
      legendary = enemy.name + " hurls a spear of water at you!";
      rolls.push(rollToHit(enemy.legendaryStrike, "Legendary attack · " + enemy.legendaryStrike.name));
    } else if (enemy.legendary) {
      legendary = enemy.name + " uses " + enemy.legendary.name + "!";
      saves.push(savingThrow(enemy.legendary));
    }
  }
  for (const roll of rolls) {
    if (roll.critical && roll.attack.onHit) saves.push(savingThrow(roll.attack.onHit));
  }
  return { damage, action, legendary, rolls, saves, charged: available && !!selected };
}