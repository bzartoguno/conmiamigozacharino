import { memo, useState } from "react";
import type { BattleTurn } from "./FishingBattleHistory";
import { FishingActionButton } from "./FishingActions";
import styles from "./Fishing.module.css";

export const responsePageSize = 12;
export const BattleResponse = memo(function BattleResponse({ turn, number, answer, answerSave }: {
  turn: BattleTurn;
  number: number;
  answer: (index: number, result: "Hit" | "Miss") => void;
  answerSave: (index: number, success: boolean) => void;
}) {
  const [page, setPage] = useState(0);
  // Roll/save indices stay original so every response reaches the right attack.
  const checks = [
    ...turn.saves.map((save, index) => ({ kind: "save" as const, save, index })),
    ...turn.rolls.map((roll, index) => ({ kind: "roll" as const, roll, index }))
  ];
  const start = page * responsePageSize;
  const pending = checks.filter(check => !(check.kind === "save" ? check.save.result : check.roll.result)).length;
  return <div aria-live="polite">
    <h3>Turn {number} · {turn.playerAction}</h3>
    <p>{turn.action}</p>
    {turn.legendary && <p><strong>Legendary action · </strong>{turn.legendary}</p>}
    {checks.length > responsePageSize && <nav className={styles.pagination} aria-label="Response pages">
      <FishingActionButton disabled={page === 0} onClick={() => setPage(page - 1)}>Previous responses</FishingActionButton>
      <span>{start + 1}–{Math.min(start + responsePageSize, checks.length)} of {checks.length} checks · {pending} unresolved</span>
      <FishingActionButton disabled={start + responsePageSize >= checks.length} onClick={() => setPage(page + 1)}>Next responses</FishingActionButton>
    </nav>}
    {checks.slice(start, start + responsePageSize).map(check => {
      if (check.kind === "save") {
        const { save, index } = check;
        return <div className={styles.hitCheck} key={"save-" + index}>
          <strong>{save.text}</strong>
          {save.detail && <p>{save.detail}</p>}
          {save.result ? <p>{save.result}</p> : <div role="group" aria-label={save.text}>
            {save.total ? "Save for half damage, rounded down." : "Save to avoid the effect."}
            <FishingActionButton onClick={() => answerSave(index, true)}>Save</FishingActionButton>
            <FishingActionButton onClick={() => answerSave(index, false)}>Fail</FishingActionButton>
          </div>}
        </div>;
      }
      const { roll, index } = check;
      return <div className={styles.hitCheck} key={"roll-" + index}>
        <strong>{roll.text}</strong>
        {roll.result ? <span> · {roll.result}</span> : <div role="group" aria-label={roll.text}>
          Does a {roll.total} hit you?
          <FishingActionButton onClick={() => answer(index, "Hit")}>Hit</FishingActionButton>
          <FishingActionButton onClick={() => answer(index, "Miss")}>Miss</FishingActionButton>
        </div>}
      </div>;
    })}
  </div>;
});
