import { applyDamage, battleLoot, counterattack, fighter } from "./fishingBattle";
import { encounters, rollDamage } from "./fishingEncounters";

const crab = (name: string) => fighter(encounters.find(e => e.name === name)!);
afterEach(() => { jest.restoreAllMocks(); });

test("swarm crabs keep summoning on every surviving damaging hit below half HP", () => {
  let group = applyDamage([crab("Crab Swarm")], 0, 6);
  expect(group).toHaveLength(1);
  group = applyDamage(group, 0, 1);
  group = applyDamage(group, 0, 1);
  group = applyDamage(group, 1, 7);
  expect(group.map(f => f.hp)).toEqual([4,5,12,12]);
  group = applyDamage(group, 0, 0);
  expect(group).toHaveLength(4);
  const turn = counterattack(group, 1, 7);
  expect(turn.rolls.map(r => r.attack.damage)).toEqual(Array(4).fill("1d6 piercing"));
  for (let i = 0; i < 4; i++) group = applyDamage(group, i, 12);
  expect(group.map(f => f.hp)).toEqual([0,0,0,0]);
  expect(battleLoot(group)).toEqual([]);
});

test("soul steal has one negative modifier roll and fixed damage", () => {
  jest.spyOn(Math, "random").mockReturnValue(.5);
  const group = [crab("Soul Stealer Crab")];
  const turn = counterattack(group, 0, 0);
  expect(turn.rolls).toHaveLength(1);
  expect(turn.rolls[0].total).toBe(5);
  expect(rollDamage(turn.rolls[0].attack, true)).toBe("999 necrotic damage.");
  expect(battleLoot(applyDamage(group, 0, 999)).map(d => d.item.rarity)).toEqual(["Uncommon"]);
});

test("tinker keeps its shop weapon across rounds and drops it", () => {
  const group = [crab("Tinker Crab")];
  const weapon = group[0].enemy.weapon!;
  for (let i = 0; i < 3; i++) {
    const turn = counterattack(group, 0, 0);
    expect(turn.rolls[0].attack.name).toBe(weapon.name);
    expect(rollDamage(turn.rolls[0].attack, false)).not.toContain("NaN");
  }
  expect(battleLoot(applyDamage(group, 0, 999))).toEqual([{shop: "Will's Weapons", item: weapon}]);
});

test("queen summons at each crossed threshold and doubles allied loot even on collapse", () => {
  jest.spyOn(Math, "random").mockReturnValue(.5);
  let group = applyDamage([crab("Queen Crab")], 0, 45);
  expect(group).toHaveLength(1);
  group = applyDamage(group, 0, 46);
  expect(group).toHaveLength(5);
  group = applyDamage(group, 0, 45);
  expect(group).toHaveLength(7);
  expect(group.slice(1).every(f => f.enemy.name === "Soul Stealer Crab")).toBe(true);
  group = applyDamage(group, 1, 12);
  group = applyDamage(group, 0, 44);
  expect(group.every(f => !f.hp)).toBe(true);
  expect(battleLoot(group)).toHaveLength(4 + 6 * 2);
});

test("non-crab victories award progressively higher rarity loot", () => {
  const expected = [
    ["U"], ["R","R","V"], ["R","R","V","V"], ["R","V","V","L"],
    ["V","V","V","L"], ["V","V","V","L","L"], ["V","V","V","L","L","L"]
  ];
  const enemies = encounters.filter(e => !e.name.includes("Crab")).sort((a,b) => a.cr - b.cr);
  expect(enemies.map(e => battleLoot([fighter(e)]).map(d => d.item.rarity?.[0]))).toEqual(expected);
});

test("mercy pauses only its target, while other living enemies still attack", () => {
  const group = [crab("Queen Crab"), crab("Crab Swarm")];
  const response = counterattack(group, 0, 0, true);
  expect(response.action).not.toContain("Queen Crab");
  expect(response.action).toContain("Crab Swarm");
  expect(group[0].charged).toBe(true);
});
