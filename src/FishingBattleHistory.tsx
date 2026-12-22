import { memo, useCallback, useState } from "react";
import type { counterattack } from "./fishingBattle";

export type BattleTurn = ReturnType<typeof counterattack>;
export const battleHistoryLimit = 50;
type History = { number: number; turns: BattleTurn[] };

export function appendBattleTurn(history: History, turn: BattleTurn): History {
  return { number: history.number + 1, turns: [turn, ...history.turns.slice(0, battleHistoryLimit - 1)] };
}

export function useBattleHistory() {
  const [history, setHistory] = useState<History>({ number: 0, turns: [] });
  const addTurn = useCallback((turn: BattleTurn) => setHistory(previous => appendBattleTurn(previous, turn)), []);
  const updateLatest = useCallback((turn: BattleTurn) => setHistory(previous => ({ ...previous, turns: [turn, ...previous.turns.slice(1)] })), []);
  return {
    turns: history.turns,
    turnNumber: history.number,
    addTurn, updateLatest
  };
}

const HistoricalTurn = memo(function HistoricalTurn({ turn, number }: { turn: BattleTurn; number: number }) {
  const [open, setOpen] = useState(false);
  return <details onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>Turn {number} · {turn.playerAction}</summary>
    {open && <p>{turn.action} {turn.legendary}
      {turn.saves.map((save, j) => <span key={"save-" + j}><br />{save.text} · {save.result}</span>)}
      {turn.rolls.map((roll, j) => <span key={"roll-" + j}><br />{roll.text} · {roll.result}</span>)}
    </p>}
  </details>;
});

export const BattleHistory = memo(function BattleHistory({ turns, turnNumber }: { turns: BattleTurn[]; turnNumber: number }) {
  const [open, setOpen] = useState(false);
  if (turns.length < 2) return null;
  return <details onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>Earlier turns</summary>
    {open && <>
      <p>Keeping the most recent {battleHistoryLimit} turns, including the current turn.</p>
      {turns.slice(1).map((turn, i) => <HistoricalTurn key={turnNumber - i - 1} turn={turn} number={turnNumber - i - 1} />)}
    </>}
  </details>;
});
