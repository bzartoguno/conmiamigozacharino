import { Enemy, encounters, enemyTurn, equip } from "./fishingEncounters";
import { itemsOfRarity, victoryLoot } from "./fishingGame";
import { tribeWillsWeapons } from "./New Inventory/tribeWillsWeapons";

export function fighter(enemy: Enemy) {
  return { enemy: equip(enemy), hp: enemy.hp, charged: true, spared: false };
}
type Fighter = ReturnType<typeof fighter>;

const allies = encounters.filter(e => ["Crab Swarm", "Soul Stealer Crab", "Tinker Crab"].includes(e.name));
const swarm = allies.find(e => e.name === "Crab Swarm")!;

export function applyDamage(group: Fighter[], target: number, damage: number) {
  const next = group.map(member => ({ ...member }));
  const victim = next[target];
  const before = victim.hp;
  victim.hp = Math.max(0, before - damage);
  if (victim.enemy.name === "Queen Crab" && !victim.hp) {
    next.forEach(member => { member.hp = 0; });
    return next;
  }
  if (!victim.hp) return next;
  const crossed = (fraction: number) => before >= victim.enemy.hp * fraction && victim.hp < victim.enemy.hp * fraction;
  if (victim.enemy.name === swarm.name && damage > 0 && victim.hp < victim.enemy.hp / 2) next.push(fighter(swarm));
  if (victim.enemy.name === "Queen Crab") {
    for (const threshold of [.75, .5, .25]) {
      if (!crossed(threshold)) continue;
      for (let i = 0; i < 2; i++) next.push(fighter(allies[Math.floor(Math.random() * allies.length)]));
    }
  }
  return next;
}

export function counterattack(group: Fighter[], target: number, damage: number, skipTarget = false) {
  const turns = group.flatMap(({ enemy, hp, charged }, i) => {
    if (!hp || (skipTarget && i === target)) return [];
    const turn = enemyTurn(enemy, hp, charged, damage);
    group[i].charged = turn.charged;
    if (group.length > 1) {
      const prefix = "#" + (i + 1) + " " + enemy.name + " · ";
      turn.action = "#" + (i + 1) + " " + turn.action;
      for (const check of [...turn.rolls, ...turn.saves]) check.text = prefix + check.text;
    }
    return [turn];
  });
  return {
    playerAction: `You dealt ${damage} damage${group.length > 1 ? " to #" + (target + 1) + " " + group[target].enemy.name : ""}.`,
    damage, target: group.length > 1 ? " to #" + (target + 1) + " " + group[target].enemy.name : "",
    action: turns.map(turn => turn.action).join(" "),
    legendary: turns.map(turn => turn.legendary).filter(Boolean).join(" "),
    rolls: turns.flatMap(turn => turn.rolls), saves: turns.flatMap(turn => turn.saves)
  };
}

function drops(enemy: Enemy): ReturnType<typeof victoryLoot> {
  if (enemy.name === "Crab Swarm") return [];
  if (enemy.weapon) return [{ shop: tribeWillsWeapons.name, item: enemy.weapon }];
  if (enemy.name === "Soul Stealer Crab") {
    const pool = itemsOfRarity("uncommon");
    return [pool[Math.floor(Math.random() * pool.length)]];
  }
  return victoryLoot(enemy.cr);
}

export function battleLoot(group: Fighter[]) {
  const royal = group[0].enemy.name === "Queen Crab";
  return group.flatMap(({ enemy, spared }, i) => {
    if (spared) return [];
    const items = drops(enemy);
    return royal && i > 0 ? [...items, ...items] : items;
  });
}