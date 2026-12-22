import { BattleHistory, useBattleHistory } from "./FishingBattleHistory";
import { EnemyRoster } from "./FishingEnemyRoster";
import { BattleResponse } from "./FishingBattleResponse";
import { applyDamage, battleLoot, counterattack, fighter } from "./fishingBattle";
import { FishingActions, FishingActionButton, FishingActionForm } from "./FishingActions";
import { Terrarium } from "./Terrarium";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { BackButton } from "./BackButton";
import { advance, Catch, FishingMethod, hook, startRound, victoryLoot } from "./fishingGame";
import { mercyOptions, mercyOutcome } from "./fishingMercy";
import { rollDamage, savingThrow, saveResult } from "./fishingEncounters";
import bobber from "./images/Fishing/FishBobber.png";
import bobber2 from "./images/Fishing/FishBobber2.png";
import bobber3 from "./images/Fishing/FishBobber3.png";
import mystery from "./images/Fishing/FishMysterCuaght.webp";
import styles from "./Fishing.module.css";

const bobbers = [bobber, bobber2, bobber3];

type Enemy = NonNullable<Catch["enemy"]>;

function FishingMethods({ cast, first = false }: { cast: (method?: FishingMethod) => void; first?: boolean }) {
  return <div className={styles.methods} role="group" aria-label="Fishing methods">
    <FishingActionButton onClick={() => cast("cast")}>{first ? "Cast line" : "Cast again"}</FishingActionButton>
    <FishingActionButton onClick={() => cast("rock")}>Rock throw</FishingActionButton>
    <FishingActionButton onClick={() => cast("dynamite")}>Dynamite</FishingActionButton>
    <FishingActionButton onClick={() => cast("spell")}>Spell</FishingActionButton>
  </div>;
}

function Battle({ enemy, flee, cast, onComplete }: { enemy: Enemy; flee: () => void; cast: (method?: FishingMethod) => void; onComplete: () => void }) {
  const [group, setGroup] = useState(() => [fighter(enemy)]);
  const [target, setTarget] = useState(0);
  const alive = group.some(member => member.hp > 0);
  const [damage, setDamage] = useState("");
  const [menu, setMenu] = useState<"fight" | "mercy" | "investigate">("fight");
  const [yieldPoints, setYieldPoints] = useState<Record<number, number>>({});
  const [hasMercyCost, setHasMercyCost] = useState(false);
  const [mercyChoice, setMercyChoice] = useState<number>();
  const [mercyRoll, setMercyRoll] = useState("");
  const [mercyMessage, setMercyMessage] = useState("");
  const [coins, setCoins] = useState(0);
  const [investigationRoll, setInvestigationRoll] = useState("");
  const [investigated, setInvestigated] = useState<Record<number, boolean>>({});
  const [investigationMessage, setInvestigationMessage] = useState("");
  const { turns, turnNumber, addTurn, updateLatest } = useBattleHistory();
  const [loot, setLoot] = useState<ReturnType<typeof victoryLoot>>([]);
  const latest = turns[0];
  const pending = latest?.rolls.some(roll => !roll.result) || latest?.saves.some(save => !save.result);

  const answer = useCallback((index: number, result: "Hit" | "Miss") => {
    const chosen = latest.rolls[index];
    const outcome = result === "Hit" ? "You take " + rollDamage(chosen.attack, chosen.critical) : "The attack misses you. You take no damage.";
    const rolls = latest.rolls.map((roll, i) => i === index ? { ...roll, result: outcome } : roll);
    const saves = result === "Hit" && chosen.attack.onHit
      ? [...latest.saves, savingThrow(chosen.attack.onHit)] : latest.saves;
    updateLatest({ ...latest, rolls, saves });
  }, [latest, updateLatest]);

  const answerSave = useCallback((index: number, success: boolean) => {
    const saves = latest.saves.map((save, i) =>
      i === index ? { ...save, result: saveResult(save, success) } : save);
    updateLatest({ ...latest, saves });
  }, [latest, updateLatest]);

  function fight(event: React.FormEvent) {
    event.preventDefault();
    const amount = Number(damage);
    if (pending || !alive || !damage || !Number.isSafeInteger(amount) || amount < 0) return;
    setMercyMessage("");
    setInvestigationMessage("");
    setMercyChoice(undefined);
    setHasMercyCost(false);
    setMercyRoll("");
    const next = applyDamage(group, target, amount);
    const survivor = next.findIndex(member => member.hp > 0);
    setDamage("");
    if (survivor === -1) {
      setLoot(battleLoot(next));
      onComplete();
    } else {
      if (!next[target].hp) setTarget(survivor);
      addTurn(counterattack(next, target, amount));
    }
    setGroup(next);
  }


  function investigate(event: React.FormEvent) {
    event.preventDefault();
    const total = Number(investigationRoll);
    if (pending || investigationRoll.trim() === "" || !Number.isSafeInteger(total)) return;
    setMercyMessage("");
    const foe = group[target].enemy;
    const dc = 10 + Math.floor(foe.cr / 2);
    const success = total >= dc;
    if (success) setInvestigated(previous => ({ ...previous, [target]: true }));
    setInvestigationMessage(success
      ? `You investigated ${foe.name}: ${total} vs DC ${dc}. Its stat block is now available.`
      : `You couldn't learn more about ${foe.name}: ${total} vs DC ${dc}.`);
    setInvestigationRoll("");
    const next = group.map(member => ({ ...member }));
    addTurn({ ...counterattack(next, target, 0), playerAction: `You investigated ${foe.name}. ${success ? "Success!" : "You learned nothing new."}` });
    setGroup(next);
  }

  function showMercy(option: ReturnType<typeof mercyOptions>[number]) {
    const roll = Number(mercyRoll);
    if (pending || !alive || (option.cost && !hasMercyCost) || !Number.isSafeInteger(roll) || mercyRoll.trim() === "") return;
    setMercyRoll("");
    const success = roll >= option.dc;
    const progress = Math.min(100, (yieldPoints[target] || 0) + (success ? option.yield : 0));
    setYieldPoints({ ...yieldPoints, [target]: progress });
    setMercyMessage(mercyOutcome(group[target].enemy.name, option, success, progress));
    setMercyChoice(undefined);
    setHasMercyCost(false);
    let next = group.map(member => ({ ...member }));
    if (progress === 100) {
      const spared = next[target];
      spared.hp = 0;
      spared.spared = true;
      setCoins(value => Math.min(800, value + (1 + Math.floor(Math.random() * 100)) * spared.enemy.cr));
      if (spared.enemy.name === "Queen Crab") next = next.map(member => ({ ...member, hp: 0, spared: true }));
    }
    const survivor = next.findIndex(member => member.hp > 0);
    if (survivor < 0) {
      setLoot(battleLoot(next));
      onComplete();
    }
    else {
      if (!next[target].hp) setTarget(survivor);
      const holds = success ? option.holdOnSuccess : option.holdAttack;
      const response = counterattack(next, target, 0, !!holds);
      if (!response.action) response.action = next[target].enemy.name + " holds its attack.";
      addTurn({ ...response, playerAction: `Mercy: ${option.label} (${option.skill}). ${mercyOutcome(group[target].enemy.name, option, success, progress)}` });
    }
    setGroup(next);
  }

  const selectTarget = useCallback((index: number) => {
    setTarget(index);
    setMercyChoice(undefined);
    setMercyRoll("");
    setHasMercyCost(false);
  }, []);

  return <>
    <article className={styles.stats}>
      <EnemyRoster group={group} target={target} selectTarget={selectTarget} />
      {alive ? <>
        <div className={styles.battleMenu} role="group" aria-label="Battle actions">
          <FishingActionButton type="button" aria-pressed={menu === "fight"} onClick={() => setMenu("fight")}>⚔ Fight</FishingActionButton>
          <FishingActionButton type="button" aria-pressed={menu === "mercy"} onClick={() => setMenu("mercy")}>♥ Mercy</FishingActionButton>
          <FishingActionButton type="button" aria-pressed={menu === "investigate"} onClick={() => setMenu("investigate")}>⌕ Investigate</FishingActionButton>
          <FishingActionButton type="button" onClick={flee}>Flee</FishingActionButton>
        </div>
        {menu === "fight" ? <><FishingActionForm className={styles.combat} onSubmit={fight}>
          <label>Damage dealt
            <input type="number" min="0" step="1" required placeholder="0 for a miss"
              value={damage} onChange={e => setDamage(e.target.value)} />
          </label>
          <FishingActionButton className={styles.cast} type="submit" disabled={pending}>Fight</FishingActionButton>
        </FishingActionForm>
        <small>All attacks are in range, including area effects. Enter damage after defenses.</small></> : menu === "investigate" ? <FishingActionForm className={styles.mercy} onSubmit={investigate}>
          <p>Investigate {group[target].enemy.name} · DC {10 + Math.floor(group[target].enemy.cr / 2)}. Enter your investigation check total. This uses your turn.</p>
          <label>Check total <input type="number" step="1" value={investigationRoll} onChange={e => setInvestigationRoll(e.target.value)} /></label>
          <FishingActionButton type="submit" disabled={!!pending || investigationRoll.trim() === ""}>Investigate</FishingActionButton>
        </FishingActionForm> : <div className={styles.mercy}>
          <p>Choose an action, then roll the listed skill and enter your total including modifiers. The creature’s reaction is a mystery.</p>
          {mercyOptions(group[target].enemy.name).map((option, i) => <FishingActionButton key={option.label} type="button" aria-pressed={mercyChoice === i} disabled={!!pending} onClick={() => { setMercyChoice(i); setMercyRoll(""); setHasMercyCost(false); }}>{option.label} · {option.skill}{option.cost ? " · costs " + option.cost : ""}</FishingActionButton>)}
          {mercyChoice !== undefined && <FishingActionForm onSubmit={event => { event.preventDefault(); showMercy(mercyOptions(group[target].enemy.name)[mercyChoice]); }}>
            <label>{mercyOptions(group[target].enemy.name)[mercyChoice].skill} total <input type="number" step="1" required value={mercyRoll} onChange={e => setMercyRoll(e.target.value)} /></label>
            {mercyOptions(group[target].enemy.name)[mercyChoice].cost && <p><label>
              <input type="checkbox" checked={hasMercyCost} onChange={e => setHasMercyCost(e.target.checked)} /> I have and will use {mercyOptions(group[target].enemy.name)[mercyChoice].cost}.
            </label><br /><small>Track this resource on your character sheet.</small></p>}
            <FishingActionButton type="submit" disabled={!!pending || mercyRoll.trim() === "" || (!!mercyOptions(group[target].enemy.name)[mercyChoice].cost && !hasMercyCost)}>Attempt mercy</FishingActionButton>
          </FishingActionForm>}
        </div>}
        {mercyMessage && <p role="status">{mercyMessage}</p>}
        {investigationMessage && <p role="status">{investigationMessage}</p>}
        {investigated[target] && <details className={styles.stats}><summary>{group[target].enemy.name} stat block</summary><StatBlock enemy={group[target].enemy} /></details>}
        {latest && <BattleResponse key={turnNumber} turn={latest} number={turnNumber} answer={answer} answerSave={answerSave} />}
        <BattleHistory turns={turns} turnNumber={turnNumber} />
      </> : <>
        <h2>{group.every(member => member.spared) ? "Spared!" : "Victory!"}</h2>
        {mercyMessage && <p>{mercyMessage}</p>}
        {coins > 0 && <p>Mercy reward: {coins} coins.</p>}
        {!loot.length && <p>{group.every(member => member.enemy.name === "Crab Swarm" && !member.spared) ? "No loot from swarm crabs." : "No loot was dropped."}</p>}
        {loot.map(({ item, shop }, i) => <details key={i}>
          <summary>{item.rarity} · {item.name}</summary>
          <p>{shop}</p><p>{item.description}</p>
        </details>)}
        <FishingMethods cast={cast} />
      </>}
    </article>
  </>;
}

function SaveInfo({ save }: { save: NonNullable<Enemy["special"]> }) {
  return <>{save.name} · {save.dc} save. {save.damage && <>{save.damage} damage, half on success. </>}
    {save.effect && <>On failure — {save.effect} </>}{save.detail}</>;
}

function StatBlock({ enemy }: { enemy: Enemy }) {
  return <article className={styles.stats}>
    <strong>{enemy.type} · CR {enemy.cr} · Amphibious</strong>
    <p>AC {enemy.ac} · Max HP {enemy.hp} · Speed {enemy.speed}</p>
    <div className={styles.scores}>{enemy.scores.map((score, i) =>
      <div key={i}>{["STR","DEX","CON","INT","WIS","CHA"][i]}<br />
        {score} ({score >= 10 ? "+" : ""}{Math.floor((score - 10) / 2)})</div>)}</div>
    <p>{enemy.defenses}</p><p>{enemy.trait}</p>
    <h3>Actions</h3>{enemy.moves.map(move => <p key={move.name}>{move.strikes.map((strike, i) =>
      <span key={i}>{strike.name} ({strike.bonus >= 0 ? "+" : ""}{strike.bonus} to hit) · {strike.damage}. {strike.effect} {strike.onHit && <SaveInfo save={strike.onHit} />}<br /></span>)}</p>)}{enemy.special && <p><SaveInfo save={enemy.special} /> (Recharge 5–6)</p>}
    {(enemy.legendary || enemy.legendaryStrike) && <><h3>Legendary abilities</h3>
      <p>Legendary Resistance (3/day). Turn a failed save into a success.</p>
      <p>Take one action at the end of another creature’s turn, up to three per round. Move up to half speed without provoking opportunity attacks, or use the ability below.</p>
      <p>{enemy.legendary ? <SaveInfo save={enemy.legendary} /> : (enemy.legendaryStrike && <>{enemy.legendaryStrike.name} (+{enemy.legendaryStrike.bonus} to hit) · {enemy.legendaryStrike.damage}. {enemy.legendaryStrike.effect}</>)}</p></>}
  </article>;
}

export function Fishing({ onBack }: { onBack: () => void }) {
  const [attempt, setAttempt] = useState(0);
  const [battleFinished, setBattleFinished] = useState(false);
  const finishBattle = useCallback(() => setBattleFinished(true), []);
  const waterControl = useRef<HTMLButtonElement>(null);
  const [catchInfo, setCatch] = useState<Catch>();
  const [bobberIndex, setBobberIndex] = useState(-1);
  const [phase, setPhase] = useState<"ready" | "playing" | "landed" | "lost" | "fled">("ready");
  const round = useRef(startRound());
  const held = useRef(false);
  const bandLayer = useRef<HTMLSpanElement>(null);
  const fishLayer = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const percent = useRef<HTMLSpanElement>(null);

  function cast(method: FishingMethod = "cast") {
    setAttempt(value => value + 1);
    setBattleFinished(false);
    held.current = false;
    round.current = startRound();
    setCatch(hook(Math.random(), method));
    setBobberIndex(index => (index + 1) % bobbers.length);
    setPhase(method === "cast" ? "playing" : "landed");
  }
  function lift() {
    if (!held.current) round.current.velocity = Math.min(-32, round.current.velocity);
    held.current = true;
  }
  function release() { held.current = false; }

  useLayoutEffect(() => {
    if (phase === "playing") waterControl.current?.focus({ preventScroll: true });
  }, [phase]);

  useEffect(() => {
    if (phase !== "playing" || !catchInfo) return;
    const band = bandLayer.current!;
    const fish = fishLayer.current!;
    const meter = fill.current!;
    const label = percent.current!;
    let previousProgress = -1;
    let previousInside = true;
    let last = performance.now();
    let frame: number;
    function tick(now: number) {
      const state = round.current;
      const inside = advance(state, Math.max(0, Math.min(.05, (now - last) / 1000)), held.current, catchInfo!.difficulty);
      last = now;
      // Full-size layers keep positions relative to the water without layout reads.
      band.style.transform = `translate3d(0, ${state.y - 50}%, 0)`;
      fish.style.transform = `translate3d(${state.fishX - 50}%, ${state.fish - 50}%, 0)`;
      meter.style.transform = `scaleY(${state.progress / 100})`;
      if (previousInside !== inside) {
        band.style.color = inside ? "#85ffbc" : "#ffca76";
        previousInside = inside;
      }
      const progress = Math.floor(state.progress);
      if (progress !== previousProgress) {
        label.textContent = progress + "%";
        previousProgress = progress;
      }
      if (state.progress === 100 || state.progress === 0) {
        setPhase(state.progress ? "landed" : "lost");
      } else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    window.addEventListener("blur", release);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("blur", release);
    };
  }, [phase, catchInfo]);

  const playing = phase === "playing";
  const landed = phase === "landed" ? catchInfo : undefined;
  const reward = landed?.reward;
  const inBattle = !!landed?.enemy && !battleFinished;
  return <main className={styles.page} data-battle={inBattle ? "active" : "inactive"}>
    <BackButton onClick={onBack} />
    <FishingActions><section className={styles.panel}>
      <div className={styles.kicker}>Other / Fishing</div>
      <h1 aria-live="polite">{playing ? "Fish on!" : landed?.name ?? (phase === "lost" ? "It got away!" : "Fishing")}</h1>
      {playing ? <>
        <p>Keep the fish inside the glowing band until the meter fills.</p>
        <button type="button" ref={waterControl} data-live-control className={styles.water} aria-label="Lift bobber"
          onClick={event => event.stopPropagation()}
          onPointerDown={e => {
            if (!e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            lift();
          }}
          onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} onBlur={release}
          onKeyDown={e => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              if (!e.repeat) lift();
            }
          }}
          onKeyUp={release} onContextMenu={e => e.preventDefault()}>
          <span ref={bandLayer} className={styles.layer}>
            <span className={styles.band}><img src={bobbers[bobberIndex]} alt="" /></span>
          </span>
          <span ref={fishLayer} className={styles.layer}>
            <img className={styles.fish} src={mystery} alt="" />
          </span>
          <span className={styles.meter}><span ref={fill} /></span>
          <span className={styles.percent} ref={percent}>35%</span>
        </button>
        <p>Tap or hold to lift the bobber · Release to sink · Space also works</p>
      </> : <>
        <div className={styles.showcase} data-tier={landed?.tier ?? "Unknown"}>
          <img className={styles.portrait} src={landed?.image ?? mystery} alt="" />
        </div>
        {landed ? <div className={styles.kicker}>{landed.tier}</div> :
          <p>Tap or hold to lift the bobber. Release to sink. Keep the fish in the band to reel it in.</p>}
        {landed?.message && <p role="status">{landed.message}</p>}
        {!landed?.enemy && <Terrarium key={attempt} caught={landed} />}
        {reward && <article className={styles.stats}>
          <div className={styles.kicker}>Legendary · {reward.shop}</div>
          <h2>{reward.item.name}</h2>
          <p>{reward.item.description}</p>
        </article>}
        {landed?.enemy
          ? <Battle key={attempt} enemy={landed.enemy} flee={() => setPhase("fled")} cast={cast} onComplete={finishBattle} />
          : <FishingMethods cast={cast} first={phase === "ready"} />}
        <p className={styles.odds}>Options unlock after one second. Only casting uses the bobber minigame.</p>
        <details className={styles.stats}><summary>Fishing odds</summary>
          <p>Cast: Common 53% · Surprise 5% · Rare 23% · Fight 12% · Legendary 6% · Mythic 1%</p>
          <p>Rock: Nothing 80% · Common 19% · Rare 1%</p>
          <p>Dynamite: Common 38% · Surprise 20% · Rare 23% · Fight 12% · Legendary 6% · Mythic 1%</p>
          <p>Spell: Common 33% · Surprise 7% · Rare 26.5% · Fight 24% · Legendary 8% · Mythic 1.5%</p>
        </details>
        <small>A Mythic Mystery Box contains one legendary shop item.</small>
      </>}
    </section></FishingActions>
  </main>;
}
