import { memo, useState } from "react";
import { FishingActionButton } from "./FishingActions";
import type { fighter } from "./fishingBattle";
import styles from "./Fishing.module.css";

export const enemyPageSize = 12;
export const EnemyRoster = memo(function EnemyRoster({ group, target, selectTarget }: {
  group: ReturnType<typeof fighter>[];
  target: number;
  selectTarget: (index: number) => void;
}) {
  const [page, setPage] = useState(0);
  const [lastTarget, setLastTarget] = useState(target);
  // Follow automatic target changes after a defeat without preventing browsing.
  if (target !== lastTarget) {
    setLastTarget(target);
    setPage(Math.floor(target / enemyPageSize));
  }
  const start = page * enemyPageSize;
  return <div role="group" aria-label="Encounter creatures">
    {group.length > enemyPageSize && <nav className={styles.pagination} aria-label="Creature pages">
      <FishingActionButton disabled={page === 0} onClick={() => setPage(page - 1)}>Previous creatures</FishingActionButton>
      <span>{start + 1}–{Math.min(start + enemyPageSize, group.length)} of {group.length} creatures</span>
      <FishingActionButton disabled={start + enemyPageSize >= group.length} onClick={() => setPage(page + 1)}>Next creatures</FishingActionButton>
    </nav>}
    {group.slice(start, start + enemyPageSize).map(({ enemy: foe, hp, spared }, offset) => {
      const index = start + offset;
      return <div key={index}>
        {group.length > 1 && <FishingActionButton className={styles.target}
          aria-pressed={!!hp && target === index} disabled={!hp} onClick={() => selectTarget(index)}>
          {hp > 0 && <img alt="" src={foe.image} />} #{index + 1} {foe.name} · {hp ? target === index ? "Targeted" : "Target" : spared ? "Spared" : "Defeated"}
        </FishingActionButton>}
        <strong aria-live="polite">{hp} / {foe.hp} HP</strong> · AC {foe.ac}
        {foe.weapon && <span> · {foe.weapon.name}</span>}
        <progress className={styles.health} aria-label={foe.name + " " + (index + 1) + " health"} max={foe.hp} value={hp} />
      </div>;
    })}
  </div>;
});
