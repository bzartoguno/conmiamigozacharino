import { hook } from "./fishingGame";
import { mercyOptions, mercyOutcome } from "./fishingMercy";
import { battleLoot, fighter } from "./fishingBattle";
import { encounters } from "./fishingEncounters";

test("the alternate methods use their own outcome distributions", () => {
  expect(hook(.79, "rock").tier).toBe("Nothing");
  expect(hook(.8, "rock").tier).toBe("Common");
  expect(hook(.995, "rock").tier).toBe("Rare");
  expect(hook(.5, "dynamite").tier).toBe("Surprise");
  expect(hook(.70, "spell").tier).toBe("Encounter");
});

test("mercy options progress in difficulty for every encounter", () => {
  for (const enemy of encounters) {
    const options = mercyOptions(enemy.name);
    expect(options.map(option => option.yield)).toEqual([25, 50, 100]);
    expect(options[1].dc - options[0].dc).toBe(5);
    expect(options[2].dc - options[1].dc).toBe(5);
  }
});

test("spared creatures do not drop battle loot", () => {
  const slime = encounters.find(enemy => enemy.name === "Slime")!;
  expect(battleLoot([{ ...fighter(slime), hp: 0, spared: true }])).toEqual([]);
});


test("mercy narration reserves departures for a successful spare", () => {
  for (const enemy of encounters) {
    for (const option of mercyOptions(enemy.name)) {
      expect(mercyOutcome(enemy.name, option, true, 75)).toBe(option.success);
      expect(mercyOutcome(enemy.name, option, true, 100)).not.toBe(option.success);
      expect(mercyOutcome(enemy.name, option, false, 75)).toBe(option.failure);
    }
  }
  const feed = mercyOptions("Slime")[0];
  expect(mercyOutcome("Slime", feed, true, 25)).not.toContain("back into the water");
  expect(mercyOutcome("Slime", feed, true, 100)).toContain("back into the water");
});

test("new Anahita and Duke Fishron actions have the supplied skills and requirements", () => {
  expect(mercyOptions("Anahita").map(({ skill, dc, cost }) => [skill, dc, cost])).toEqual([
    ["Nature", 10, undefined], ["Persuasion", 15, undefined], ["Luck", 20, "a healing spell"]
  ]);
  const duke = mercyOptions("Duke Fishron");
  expect(duke[0]).toMatchObject({ skill: "Deception", dc: 11, yield: 25 });
  expect(duke[2]).toMatchObject({ skill: "Animal Handling", dc: 21, yield: 100, cost: "a truffle" });
  expect(mercyOptions("Queen Crab").map(option => option.holdAttack)).toEqual([undefined, true, true]);
});

test("spell doubles fights and improves every non-common outcome; dynamite preserves other odds", () => {
  const counts = (method: "cast" | "dynamite" | "spell") => {
    const result: Record<string, number> = {};
    for (let i = 0; i < 1000; i++) {
      const tier = hook((i + .5) / 1000, method).tier;
      result[tier] = (result[tier] || 0) + 1;
    }
    return result;
  };
  const base = counts("cast");
  const spell = counts("spell");
  const dynamite = counts("dynamite");
  expect(spell.Encounter).toBe(base.Encounter * 2);
  for (const tier of ["Surprise", "Rare", "Legendary", "Mythic"]) expect(spell[tier]).toBeGreaterThan(base[tier]);
  for (const tier of ["Rare", "Encounter", "Legendary", "Mythic"]) expect(dynamite[tier]).toBe(base[tier]);
  expect(dynamite.Surprise).toBe(200);
});
