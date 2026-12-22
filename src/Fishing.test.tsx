import { flushSync } from "react-dom";
import { Profiler, StrictMode } from "react";
import { Terrarium, swim } from "./Terrarium";
import { setCookie } from "./cookies";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Fishing } from "./FishingPage";
import { advance, fightTable, pickEncounter, fishPools, hook, prizes, startRound } from "./fishingGame";
import { encounters, enemyTurn } from "./fishingEncounters";

function clickReady(element: HTMLElement) {
  act(() => { jest.advanceTimersByTime(1000); });
  fireEvent.click(element);
}

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.restoreAllMocks(); jest.useRealTimers(); });

test("repeated casts animate without React updates or leftover frames", () => {
  jest.useFakeTimers();
  jest.spyOn(Math, "random").mockReturnValue(.5);
  const renderCount = jest.fn();
  const frames = jest.spyOn(window, "requestAnimationFrame");
  const { unmount } = render(<Profiler id="fishing" onRender={renderCount}>
    <Fishing onBack={jest.fn()} />
  </Profiler>);
  for (let i = 0; i < 30; i++) {
    clickReady(screen.getByText(i ? "Cast again" : "Cast line"));
    renderCount.mockClear();
    act(() => { jest.advanceTimersByTime(500); });
    expect(renderCount).not.toHaveBeenCalled();
    expect(screen.queryByText("35%")).toBeNull();
    act(() => { jest.advanceTimersByTime(9000); });
    frames.mockClear();
    act(() => { jest.advanceTimersByTime(1000); });
    expect(frames).not.toHaveBeenCalled();
  }
  clickReady(screen.getByText("Cast again"));
  unmount();
  frames.mockClear();
  act(() => { jest.advanceTimersByTime(1000); });
  expect(frames).not.toHaveBeenCalled();
});

function landCatch(roll: number, enemyIndex = 2) {
  jest.useFakeTimers();
  const random = jest.spyOn(Math, "random").mockReturnValue(.5);
  render(<Fishing onBack={jest.fn()} />);
  const enemy = encounters[enemyIndex];
  const start = fightTable.filter(entry => entry.enemy.cr < enemy.cr).reduce((sum, entry) => sum + entry.weight, 0);
  random.mockReturnValueOnce(roll).mockReturnValueOnce((start + .1) / 100);
  clickReady(screen.getByText("Cast line"));
  const water = screen.getByRole("button", {name: "Lift bobber"});
  for (let i = 0; i < 15 && water.isConnected; i++) {
    fireEvent.keyDown(water, {key: " "});
    fireEvent.keyUp(water, {key: " "});
    act(() => { jest.advanceTimersByTime(416); });
  }
}

test.each([.995, .87])("tapping lands a special catch at roll %s", roll => {
  landCatch(roll);
  expect(screen.getByText(roll > .99 ? "Mystery Box" : "Duke Fishron")).toBeInTheDocument();
  expect(screen.getByText(roll > .99 ? /Legendary · / : /270 \/ 270 HP/)).toBeInTheDocument();
});

test("recasting unlocks one second after landing a catch", () => {
  landCatch(.2);
  const button = screen.getByText("Cast again");
  act(() => { jest.advanceTimersByTime(999); });
  expect(button).toBeDisabled();
  act(() => { jest.advanceTimersByTime(1); });
  expect(button).toBeEnabled();
});

function deal(amount: number) {
  fireEvent.change(screen.getByLabelText("Damage dealt"), {target: {value: String(amount)}});
  clickReady(screen.getByText("Fight"));
}

test("a surviving enemy responds, then drops loot only on defeat", () => {
  landCatch(.87);
  expect(screen.getByRole("main")).toHaveAttribute("data-battle", "active");
  deal(269);
  expect(screen.getByText("1 / 270 HP")).toBeInTheDocument();
  expect(screen.getAllByText(/To hit with advantage.*11 \+ 13 = 24/)).toHaveLength(2);
  expect(screen.getAllByText("Does a 24 hit you?")).toHaveLength(2);
  clickReady(screen.getAllByText("Hit")[0]);
  expect(screen.getByText("Fight")).toBeDisabled();
  clickReady(screen.getByText("Miss"));
  act(() => { jest.advanceTimersByTime(1000); });
  expect(screen.getByText("Fight")).toBeEnabled();
  expect(screen.getByText("Flee")).toBeInTheDocument();
  expect(screen.queryByText("Cast again")).toBeNull();
  deal(10);
  expect(screen.getByText("0 / 270 HP")).toBeInTheDocument();
  expect(screen.getByRole("main")).toHaveAttribute("data-battle", "inactive");
  expect(screen.getAllByText(/^Very Rare ·/)).toHaveLength(2);
  expect(screen.getAllByText(/^Rare ·/)).toHaveLength(2);
  expect(screen.queryByText("Fight")).toBeNull();
  expect(screen.getByText("Cast again")).toBeDisabled();
  act(() => { jest.advanceTimersByTime(1000); });
  clickReady(screen.getByText("Cast again"));
  expect(screen.getByText("Fish on!")).toBeInTheDocument();
});

test("fleeing returns to the dock without loot", () => {
  landCatch(.87);
  deal(0);
  expect(screen.getByText(/Turn 1/)).toBeInTheDocument();
  clickReady(screen.getByText("Flee"));
  expect(screen.getByRole("main")).toHaveAttribute("data-battle", "inactive");
  expect(screen.getByText("Cast again")).toBeDisabled();
  expect(screen.queryByText("Victory!")).toBeNull();
});

test("specials need to recharge and only bosses use legendary actions", () => {
  jest.spyOn(Math, "random").mockReturnValue(.1);
  const first = enemyTurn(encounters[0], 200, true, 0);
  expect(first.action).toMatch(/Shadow Blast/);
  expect(first.rolls).toHaveLength(0);
  expect(enemyTurn(encounters[3], 150, true, 0).rolls[0].text).toMatch(/Legendary attack.*3 \+ 12 = 15/);
  expect(first.legendary).toMatch(/Shadow Down/);
  expect(enemyTurn(encounters[0], 200, first.charged, 0).action).toMatch(/Shadow Lugia sweeps its wings at you twice/);
  expect(enemyTurn(encounters[1], 20, true, 0).legendary).toBe("");
});

test("cast odds and legendary shop rewards", () => {
  expect([0, .529, .579, .58, .81, .929, .93, .99].map(n => hook(n).tier))
    .toEqual(["Common", "Common", "Surprise", "Rare", "Encounter", "Encounter", "Legendary", "Mythic"]);
  expect(new Set(prizes.map(p => p.shop)).size).toBe(6);
  expect(prizes.every(p => p.item.rarity === "Legendary")).toBe(true);
  expect(prizes).toContain(hook(.995).reward);
  expect(hook(.95).reward).toBeUndefined();
  expect(encounters).toHaveLength(11);
});

test("holding lifts, release sinks, and tracking wins at every difficulty", () => {
  jest.spyOn(Math, "random").mockReturnValue(.5);
  for (const level of [0, 1, 2, 3]) {
    const state = startRound();
    advance(state, .05, true, level);
    expect(state.y).toBeLessThan(50);
    for (let i = 0; i < 600 && state.progress < 100; i++) {
      advance(state, 1/60, state.y + state.velocity * .1 > state.fish, level);
    }
    expect(state.progress).toBe(100);
  }
});

test("recasting cycles the bobbers and keeps the catch hidden", () => {
  jest.useFakeTimers();
  jest.spyOn(Math, "random").mockReturnValue(.5);
  render(<Fishing onBack={jest.fn()} />);
  clickReady(screen.getByText("Cast line"));
  expect(screen.getByRole("button", {name: "Lift bobber"})).toHaveFocus();
  for (const suffix of ["", "2", "3", ""]) {
    const images = screen.getByRole("button", {name: "Lift bobber"}).querySelectorAll("img");
    expect(images[0]).toHaveAttribute("src", "FishBobber" + suffix + ".png");
    expect(images[1]).toHaveAttribute("src", "FishMysterCuaght.webp");
    act(() => { jest.advanceTimersByTime(9000); });
    expect(screen.getByText("It got away!")).toBeInTheDocument();
    act(() => { jest.advanceTimersByTime(1000); });
    clickReady(screen.getByText("Cast again"));
  }
});

test("Wing Strike asks about the modified total and rolls damage only on hit", () => {
  landCatch(.87, 0);
  const random = Math.random as jest.Mock;
  random.mockReturnValueOnce(.3).mockReturnValueOnce(.1);
  deal(0);
  expect(screen.getByText("Does a 17 hit you?")).toBeInTheDocument();
  expect(screen.queryByText(/damage · bludgeoning/)).toBeNull();
  random.mockReturnValueOnce(0).mockReturnValueOnce(.125).mockReturnValueOnce(.25)
    .mockReturnValueOnce(.375).mockReturnValueOnce(.5);
  clickReady(screen.getAllByText("Hit")[0]);
  expect(screen.getByText(/You take 23 damage · bludgeoning .* = 14 · necrotic .* = 9/)).toBeInTheDocument();
  clickReady(screen.getByText("Miss"));
  expect(screen.getByText(/The attack misses you/)).toBeInTheDocument();
});

test("named catches match their images and each Pokémon has four actions", () => {
  expect(fishPools.map(pool => pool.length)).toEqual([145, 16, 9]);
  for (const fish of fishPools.flat()) {
    expect(fish.image.replace(/_/g, "")).toContain(fish.name.replace(/ /g, ""));
  }
  for (const enemy of encounters.filter(e => /Kyogre|Lugia/.test(e.name))) {
    expect(enemy.moves.length + 1).toBe(4);
  }
});

test("natural 20 doubles the entire hit and natural 1 misses without prompts", () => {
  landCatch(.87, 0);
  const random = Math.random as jest.Mock;
  random.mockReturnValueOnce(.3).mockReturnValueOnce(.99).mockReturnValue(0);
  deal(1);
  expect(screen.getByText(/All attacks are in range/)).toBeInTheDocument();
  expect(screen.getByText(/26 damage \(13 × 2\)/)).toBeInTheDocument();
  expect(screen.getByText(/natural 1, automatic miss/)).toBeInTheDocument();
  expect(screen.queryByText("Hit")).toBeNull();
  expect(screen.getByText("Save")).toBeInTheDocument();
  clickReady(screen.getByText("Save"));
  expect(screen.getByText(/You avoid the effect/)).toBeInTheDocument();
  act(() => { jest.advanceTimersByTime(1000); });
  expect(screen.getByText("Fight")).toBeEnabled();
});

test.each(["Save", "Fail"])("a %s resolves the original saving throw damage", choice => {
  landCatch(.87, 1);
  const random = Math.random as jest.Mock;
  random.mockReturnValueOnce(0).mockReturnValueOnce(.2).mockReturnValue(0);
  deal(1);
  expect(screen.getByText(/DC 13 Dex save · 5 acid damage/)).toBeInTheDocument();
  expect(screen.getByText("Fight")).toBeDisabled();
  clickReady(screen.getByText(choice));
  expect(screen.getByText(choice === "Save" ? /Saved! You take 2 damage/ : /Failed. You take 5 damage. You fall prone/)).toBeInTheDocument();
  act(() => { jest.advanceTimersByTime(1000); });
  expect(screen.getByText("Fight")).toBeEnabled();
});

test("a full terrarium replaces only the chosen resident and remembers it", () => {
  setCookie("fishingTerrarium", encodeURIComponent(JSON.stringify(fishPools[1].slice(0,5).map(f => f.name))));
  const caught = { ...fishPools[2][0], tier: "Legendary", difficulty: 2 };
  const first = render(<Terrarium caught={caught} />);
  clickReady(screen.getByText("Add to terrarium"));
  clickReady(screen.getByText("Cancel"));
  clickReady(screen.getByText("Add to terrarium"));
  clickReady(screen.getByText("2. " + fishPools[1][1].name));
  expect(screen.queryByText("Add to terrarium")).toBeNull();
  first.unmount();
  render(<Terrarium caught={caught} />);
  clickReady(screen.getByText("Add to terrarium"));
  expect(screen.getByText("2. " + caught.name)).toBeInTheDocument();
  expect(screen.getByText("Terrarium (5/5)")).toBeInTheDocument();
  setCookie("fishingTerrarium", "", -1);
});

test("fish bounce off each other and walls", () => {
  const fish = [{x: 10, y: 10, vx: 10, vy: 0}, {x: 30, y: 10, vx: -10, vy: 0}];
  swim(fish, .05, 100, 100, 20);
  expect(fish.map(f => f.vx)).toEqual([-10, 10]);
  fish[0].x = 0;
  swim(fish, .05, 100, 100, 20);
  expect(fish[0].vx).toBe(10);
});

test("surprises and encounters borrow all four speeds and crate gold includes both limits", () => {
  const random = jest.spyOn(Math, "random");
  for (const n of [0, .9999]) {
    random.mockReturnValueOnce(.65).mockReturnValueOnce(n);
    expect(hook(.55).message).toContain(n ? "500 pieces" : "1 piece");
  }
  for (const roll of [.55, .85]) {
    for (const level of [0, 1, 2, 3]) {
      random.mockReturnValueOnce(0).mockReturnValueOnce(level / 4);
      expect(hook(roll).difficulty).toBe(level);
    }
  }
  random.mockReturnValue(.99);
  expect(hook(.55).message).toContain("F!5H-1N-D-B7G");
});

test("a player can track a moving target at every speed", () => {
  const random = jest.spyOn(Math, "random");
  for (const level of [0,1,2,3]) {
    let i = 0;
    random.mockImplementation(() => [.95,.5,.05,.5][i++ % 4]);
    const state = startRound();
    for (let frame = 0; frame < 1200 && state.progress > 0 && state.progress < 100; frame++) {
      advance(state, 1/60, state.y + state.velocity * .12 > state.fish, level);
    }
    expect(state.progress).toBe(100);
  }
});

test("the mystery icon bounces horizontally without changing the catch zone", () => {
  const state = startRound();
  state.fishX = 72;
  advance(state, .05, false, 3);
  expect(state.direction).toBe(-1);
  expect(advance(state, .05, false, 3)).toBe(true);
  expect(state.fishX).toBeLessThan(73);
});

test("old boxes are excluded while saved fish stay and Mythic loot still works", () => {
  setCookie("fishingTerrarium", encodeURIComponent(JSON.stringify(["Mystery Box", fishPools[1][0].name])));
  const caught = hook(.995);
  expect(caught.reward).toBeDefined();
  render(<Terrarium caught={caught} />);
  expect(screen.getByText("Terrarium (1/5)")).toBeInTheDocument();
  expect(screen.queryByText("Add to terrarium")).toBeNull();
  setCookie("fishingTerrarium", "", -1);
});

test("swarm target buttons direct damage to separate health bars", () => {
  landCatch(.87, 7);
  deal(7);
  expect(screen.getByText("5 / 12 HP")).toBeInTheDocument();
  expect(screen.getByText("12 / 12 HP")).toBeInTheDocument();
  clickReady(screen.getByRole("button", {name: /#2 Crab Swarm/}));
  screen.getAllByText("Miss").forEach(button => clickReady(button));
  deal(12);
  expect(screen.getByText("0 / 12 HP")).toBeInTheDocument();
  clickReady(screen.getByText("Miss"));
  deal(5);
  expect(screen.getByText("No loot from swarm crabs.")).toBeInTheDocument();
});

test("fight chances decrease with CR while all encounters remain reachable", () => {
  const counts = new Map<string, number>();
  for (let i = 0; i < 1000; i++) {
    const enemy = pickEncounter((i + .5) / 1000);
    counts.set(enemy.name, (counts.get(enemy.name) ?? 0) + 1);
  }
  expect(counts.get("Slime")).toBe(300);
  expect(counts.get("Primal Kyogre")).toBe(5);
  expect(counts.size).toBe(encounters.length);
  expect(Array.from(counts.values())).toEqual([300,220,150,100,80,50,40,25,20,10,5]);
});


test("investigation consumes a turn and reveals the stat block only on success", () => {
  landCatch(.87, 1);
  expect(screen.queryByText("Slime stat block")).toBeNull();
  clickReady(screen.getByRole("button", { name: /Investigate/ }));
  expect(screen.getByText(/Investigate Slime · DC 11/)).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Check total"), { target: { value: "11" } });
  clickReady(screen.getByRole("button", { name: "Investigate" }));
  expect(screen.getByText("Slime stat block")).toBeInTheDocument();
  expect(screen.getByText(/Turn 1/)).toBeInTheDocument();
  expect(screen.getByText(/Pseudopod.*To hit/)).toBeInTheDocument();
});

test("mercy choices hide thresholds and request the selected skill", () => {
  landCatch(.87, 1);
  clickReady(screen.getByRole("button", { name: /♥ Mercy/ }));
  expect(screen.queryByText(/DC 15/)).toBeNull();
  clickReady(screen.getByRole("button", { name: /Attempt to pet it · Animal Handling/ }));
  fireEvent.change(screen.getByLabelText("Animal Handling total"), { target: { value: "15" } });
  clickReady(screen.getByRole("button", { name: "Attempt mercy" }));
  expect(screen.getByText("Spared!")).toBeInTheDocument();
  expect(screen.getByRole("main")).toHaveAttribute("data-battle", "inactive");
  expect(screen.queryByText(/vs DC/)).toBeNull();
});

test("new mercy costs require confirmation and success spares without loot", () => {
  landCatch(.87, 3);
  clickReady(screen.getByRole("button", { name: /♥ Mercy/ }));
  clickReady(screen.getByRole("button", { name: /Cast a healing spell/ }));
  fireEvent.change(screen.getByLabelText("Luck total"), { target: { value: "20" } });
  act(() => { jest.advanceTimersByTime(1000); });
  expect(screen.getByText("Attempt mercy")).toBeDisabled();
  fireEvent.click(screen.getByRole("checkbox"));
  clickReady(screen.getByText("Attempt mercy"));
  expect(screen.getByText("Spared!")).toBeInTheDocument();
  expect(screen.getByRole("main")).toHaveAttribute("data-battle", "inactive");
  expect(screen.getByText("No loot was dropped.")).toBeInTheDocument();
  expect(screen.getByText("Mercy reward: 714 coins.")).toBeInTheDocument();
});

test("a failed royal bow consumes a turn but the Queen holds her attack", () => {
  landCatch(.87, 8);
  clickReady(screen.getByRole("button", { name: /♥ Mercy/ }));
  clickReady(screen.getByRole("button", { name: /Formally bow/ }));
  fireEvent.change(screen.getByLabelText("History total"), { target: { value: "1" } });
  clickReady(screen.getByText("Attempt mercy"));
  expect(screen.getByText("Queen Crab holds its attack.")).toBeInTheDocument();
  expect(screen.queryByText("Hit")).toBeNull();
  expect(screen.queryByText("Save")).toBeNull();
  expect(screen.queryByText("Spared!")).toBeNull();
});


test.each([
  ["Cast line", "Fish on!"],
  ["Rock throw", "Nothing this time"],
  ["Dynamite", "Surprise"],
  ["Spell", "Rare"]
])("%s works after the cooldown even with an intervening event flush", (label, result) => {
  jest.spyOn(Math, "random").mockReturnValue(.5);
  render(<StrictMode><Fishing onBack={jest.fn()} /></StrictMode>);
  const button = screen.getByRole("button", { name: label });
  expect(button).toBeDisabled();
  act(() => { jest.advanceTimersByTime(1000); });
  button.addEventListener("click", () => flushSync(() => {}));
  fireEvent.click(button);
  expect(screen.getByText(result)).toBeInTheDocument();
});

test("combat keeps working and turn numbers keep increasing after history rolls over", () => {
  landCatch(.87, 9);
  (Math.random as jest.Mock).mockReturnValue(0); // Soul Stealer Crab automatically misses.
  for (let i = 0; i < 70; i++) deal(0);
  expect(screen.getByRole("heading", { name: "Turn 70 · You dealt 0 damage." })).toBeInTheDocument();
  const history = screen.getByText("Earlier turns").parentElement as HTMLDetailsElement;
  expect(history.querySelectorAll("details")).toHaveLength(0);
  act(() => { history.open = true; fireEvent(history, new Event("toggle")); });
  expect(screen.getByText("Turn 21 · You dealt 0 damage.")).toBeInTheDocument();
  expect(screen.queryByText("Turn 20 · You dealt 0 damage.")).toBeNull();
  deal(0);
  expect(screen.getByRole("heading", { name: "Turn 71 · You dealt 0 damage." })).toBeInTheDocument();
  expect(screen.queryByText("Turn 21 · You dealt 0 damage.")).toBeNull();
});
