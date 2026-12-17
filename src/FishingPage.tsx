import { applyDamage, battleLoot, counterattack, fighter } from "./fishingBattle";
import { Terrarium } from "./Terrarium";
import { useEffect, useRef, useState } from "react";
import { BackButton } from "./BackButton";
import { advance, Catch, hook, startRound, victoryLoot } from "./fishingGame";
import { rollDamage, savingThrow, saveResult } from "./fishingEncounters";
import bobber from "./images/Fishing/FishBobber.png";
import bobber2 from "./images/Fishing/FishBobber2.png";
import bobber3 from "./images/Fishing/FishBobber3.png";
import mystery from "./images/Fishing/FishMysterCuaght.webp";
import styles from "./Fishing.module.css";

const bobbers = [bobber, bobber2, bobber3];

type Enemy = NonNullable<Catch["enemy"]>;

function CastButton({ cast, first = false }: { cast: () => void; first?: boolean }) {
  const [ready, setReady] = useState(first);
  useEffect(() => {
    if (first) return;
    const timer = window.setTimeout(() => setReady(true), 1000);
    return () => window.clearTimeout(timer);
  }, [first]);
  return <button className={styles.cast} disabled={!ready} onClick={cast}>
    {first ? "Cast line" : "Cast again"}
  </button>;
}

function Battle({ enemy, flee, cast }: { enemy: Enemy; flee: () => void; cast: () => void }) {
  const [group, setGroup] = useState(() => [fighter(enemy)]);
  const [target, setTarget] = useState(0);
  const alive = group.some(member => member.hp > 0);
  const [damage, setDamage] = useState("");
  const [turns, setTurns] = useState<ReturnType<typeof counterattack>[]>([]);
  const [loot, setLoot] = useState<ReturnType<typeof victoryLoot>>([]);
  const latest = turns[0];
  const pending = latest?.rolls.some(roll => !roll.result) || latest?.saves.some(save => !save.result);

  function answer(index: number, result: "Hit" | "Miss") {
    const chosen = latest.rolls[index];
    const outcome = result === "Hit" ? "You take " + rollDamage(chosen.attack, chosen.critical) : "The attack misses you. You take no damage.";
    const rolls = latest.rolls.map((roll, i) => i === index ? { ...roll, result: outcome } : roll);
    const saves = result === "Hit" && chosen.attack.onHit
      ? [...latest.saves, savingThrow(chosen.attack.onHit)] : latest.saves;
    setTurns([{ ...latest, rolls, saves }, ...turns.slice(1)]);
  }

  function answerSave(index: number, success: boolean) {
    const saves = latest.saves.map((save, i) =>
      i === index ? { ...save, result: saveResult(save, success) } : save);
    setTurns([{ ...latest, saves }, ...turns.slice(1)]);
  }

  function fight(event: React.FormEvent) {
    event.preventDefault();
    const amount = Number(damage);
    if (pending || !alive || !damage || !Number.isSafeInteger(amount) || amount < 0) return;
    const next = applyDamage(group, target, amount);
    const survivor = next.findIndex(member => member.hp > 0);
    setDamage("");
    if (survivor === -1) {
      setLoot(battleLoot(next));
    } else {
      if (!next[target].hp) setTarget(survivor);
      setTurns([counterattack(next, target, amount), ...turns]);
    }
    setGroup(next);
  }

  return <>
    <article className={styles.stats}>
      {group.map(({ enemy: foe, hp }, i) => <div key={i}>
        {group.length > 1 && <button type="button" className={styles.target}
          aria-pressed={alive && target === i} disabled={!hp} onClick={() => setTarget(i)}>
          <img alt="" src={foe.image} /> #{i + 1} {foe.name} · {hp ? target === i ? "Targeted" : "Target" : "Defeated"}
        </button>}
        <strong aria-live="polite">{hp} / {foe.hp} HP</strong> · AC {foe.ac}
        {foe.weapon && <span> · {foe.weapon.name}</span>}
        <progress className={styles.health} aria-label={foe.name + " " + (i + 1) + " health"} max={foe.hp} value={hp} />
      </div>)}
      {alive ? <>
        <form className={styles.combat} onSubmit={fight}>
          <label>Damage dealt
            <input type="number" min="0" step="1" required placeholder="0 for a miss"
              value={damage} onChange={e => setDamage(e.target.value)} />
          </label>
          <button className={styles.cast} type="submit" disabled={pending}>Fight</button>
          <button className={styles.flee} type="button" onClick={flee}>Flee</button>
        </form>
        <small>All attacks are in range, including area effects. Enter damage after defenses.</small>
        <div aria-live="polite">
          {latest && <>
            <h3>Turn {turns.length} · You dealt {latest.damage} damage{latest.target}</h3>
            <p>{latest.action}</p>
            {latest.legendary && <p><strong>Legendary action · </strong>{latest.legendary}</p>}
            {latest.saves.map((save, i) => <div className={styles.hitCheck} key={"save-" + turns.length + "-" + i}>
              <strong>{save.text}</strong>
              {save.detail && <p>{save.detail}</p>}
              {save.result ? <p>{save.result}</p> : <div role="group" aria-label={save.text}>
                {save.total ? "Save for half damage, rounded down." : "Save to avoid the effect."}
                <button onClick={() => answerSave(i, true)}>Save</button>
                <button onClick={() => answerSave(i, false)}>Fail</button>
              </div>}
            </div>)}
            {latest.rolls.map((roll, i) => <div className={styles.hitCheck} key={turns.length + "-" + i}>
              <strong>{roll.text}</strong>
              {roll.result ? <span> · {roll.result}</span> :
                <div role="group" aria-label={roll.text}>
                  Does a {roll.total} hit you?
                  <button onClick={() => answer(i, "Hit")}>Hit</button>
                  <button onClick={() => answer(i, "Miss")}>Miss</button>
                </div>}
            </div>)}
          </>}
        </div>
        {turns.length > 1 && <details><summary>Earlier turns</summary>
          {turns.slice(1).map((turn, i) => <p key={turns.length - i}>
            Turn {turns.length - i - 1} · You dealt {turn.damage} damage{turn.target}. {turn.action} {turn.legendary}
            {turn.saves.map(save => <span key={save.text}><br />{save.text} · {save.result}</span>)}
            {turn.rolls.map(roll => <span key={roll.text}><br />{roll.text} · {roll.result}</span>)}
          </p>)}
        </details>}
      </> : <>
        <h2>Victory!</h2>
        {!loot.length && <p>No loot from swarm crabs.</p>}
        {loot.map(({ item, shop }, i) => <details key={i}>
          <summary>{item.rarity} · {item.name}</summary>
          <p>{shop}</p><p>{item.description}</p>
        </details>)}
        <CastButton cast={cast} />
      </>}
    </article>
    <details className={styles.stats}><summary>Stat block</summary><StatBlock enemy={group[target].enemy} /></details>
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
  const [catchInfo, setCatch] = useState<Catch>();
  const [bobberIndex, setBobberIndex] = useState(-1);
  const [phase, setPhase] = useState<"ready" | "playing" | "landed" | "lost" | "fled">("ready");
  const round = useRef(startRound());
  const held = useRef(false);
  const bandLayer = useRef<HTMLSpanElement>(null);
  const fishLayer = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const percent = useRef<HTMLSpanElement>(null);

  function cast() {
    held.current = false;
    round.current = startRound();
    setCatch(hook());
    setBobberIndex(index => (index + 1) % bobbers.length);
    setPhase("playing");
  }
  function lift() {
    if (!held.current) round.current.velocity = Math.min(-32, round.current.velocity);
    held.current = true;
  }
  function release() { held.current = false; }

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
  return <main className={styles.page}>
    <BackButton onClick={onBack} />
    <section className={styles.panel}>
      <div className={styles.kicker}>Other / Fishing</div>
      <h1 aria-live="polite">{playing ? "Fish on!" : landed?.name ?? (phase === "lost" ? "It got away!" : "Fishing")}</h1>
      {playing ? <>
        <p>Keep the fish inside the glowing band until the meter fills.</p>
        <button className={styles.water} aria-label="Lift bobber" autoFocus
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
        <img className={styles.portrait} src={landed?.image ?? mystery} alt="" />
        {landed ? <div className={styles.kicker}>{landed.tier}</div> :
          <p>Tap or hold to lift the bobber. Release to sink. Keep the fish in the band to reel it in.</p>}
        {landed?.message && <p role="status">{landed.message}</p>}
        {!landed?.enemy && <Terrarium caught={landed} />}
        {reward && <article className={styles.stats}>
          <div className={styles.kicker}>Legendary · {reward.shop}</div>
          <h2>{reward.item.name}</h2>
          <p>{reward.item.description}</p>
        </article>}
        {landed?.enemy
          ? <Battle enemy={landed.enemy} flee={() => setPhase("fled")} cast={cast} />
          : <CastButton cast={cast} first={phase === "ready"} />}
        <p className={styles.odds}>Common 53% · Surprise 5% · Rare 23% · Fight 12% · Legendary 6% · Mythic 1%</p>
        <small>A Mythic Mystery Box contains one legendary shop item.</small>
      </>}
    </section>
  </main>;
}
