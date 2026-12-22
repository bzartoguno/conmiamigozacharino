import { Terrarium } from "./Terrarium";
import { fishPools } from "./fishingGame";
import { setCookie } from "./cookies";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { appendBattleTurn, BattleHistory, BattleTurn, battleHistoryLimit } from "./FishingBattleHistory";
import { EnemyRoster, enemyPageSize } from "./FishingEnemyRoster";
import { BattleResponse, responsePageSize } from "./FishingBattleResponse";
import { counterattack, fighter } from "./fishingBattle";
import { encounters } from "./fishingEncounters";
import { FishingActions } from "./FishingActions";

beforeEach(() => jest.useFakeTimers());
afterEach(() => { jest.restoreAllMocks(); jest.useRealTimers(); });
const wait = () => act(() => { jest.advanceTimersByTime(1000); });
const swarm = encounters.find(enemy => enemy.name === "Crab Swarm")!;
const emptyTurn = (number: number): BattleTurn => ({ playerAction: `Action ${number}`, damage: 0, target: "", action: "Enemy responds", legendary: "", rolls: [], saves: [] });

test("ten thousand turns retain only fifty and a closed history mounts no old entries", () => {
  let history = { number: 0, turns: [] as BattleTurn[] };
  for (let number = 1; number <= 10000; number++) history = appendBattleTurn(history, emptyTurn(number));
  expect(history.number).toBe(10000);
  expect(history.turns).toHaveLength(battleHistoryLimit);
  expect(history.turns[49].playerAction).toBe("Action 9951");
  const { container } = render(<BattleHistory turns={history.turns} turnNumber={history.number} />);
  expect(container.querySelectorAll("details")).toHaveLength(1);
  expect(screen.queryByText(/Action 9951/)).toBeNull();
  const details = screen.getByText("Earlier turns").parentElement as HTMLDetailsElement;
  act(() => { details.open = true; fireEvent(details, new Event("toggle")); });
  expect(screen.getByText("Turn 9951 · Action 9951")).toBeInTheDocument();
  expect(screen.queryByText("Enemy responds")).toBeNull();
  expect(container.querySelectorAll("details")).toHaveLength(50);
  act(() => { details.open = false; fireEvent(details, new Event("toggle")); });
  expect(container.querySelectorAll("details")).toHaveLength(1);
});

test("a thousand creatures mount only one page and still permit selecting any target", () => {
  const group = Array.from({ length: 1000 }, () => fighter(swarm));
  const selectTarget = jest.fn();
  const view = (target: number) => <FishingActions><EnemyRoster group={group} target={target} selectTarget={selectTarget} /></FishingActions>;
  const { container, rerender } = render(view(0));
  expect(container.querySelectorAll("progress")).toHaveLength(enemyPageSize);
  expect(container.querySelectorAll("img")).toHaveLength(enemyPageSize);
  wait();
  fireEvent.click(screen.getByText("Next creatures"));
  wait();
  fireEvent.click(screen.getByRole("button", { name: /#13 Crab Swarm/ }));
  expect(selectTarget).toHaveBeenCalledWith(12);
  rerender(view(999));
  expect(screen.getByRole("button", { name: /#1000 Crab Swarm/ })).toHaveAttribute("aria-pressed", "true");
  expect(container.querySelectorAll("progress").length).toBeLessThanOrEqual(enemyPageSize);
  expect(group).toHaveLength(1000);
});

test("large attack groups keep all rolls but mount only twelve checks at a time", () => {
  jest.spyOn(Math, "random").mockReturnValue(.5);
  const group = Array.from({ length: 300 }, () => fighter(swarm));
  const turn = counterattack(group, 0, 0);
  const answer = jest.fn();
  const { container } = render(<FishingActions><BattleResponse turn={turn} number={1000} answer={answer} answerSave={jest.fn()} /></FishingActions>);
  expect(turn.rolls).toHaveLength(300);
  expect(screen.getAllByText("Hit")).toHaveLength(responsePageSize);
  expect(container.querySelectorAll(".hitCheck")).toHaveLength(responsePageSize);
  wait();
  fireEvent.click(screen.getByText("Next responses"));
  wait();
  fireEvent.click(screen.getAllByText("Hit")[0]);
  expect(answer).toHaveBeenCalledWith(12, "Hit");
});

test("unchanged creature rows skip rebuilding while unrelated parent state changes", () => {
  const reads = jest.fn();
  const group = new Proxy(Array.from({ length: 1000 }, () => fighter(swarm)), {
    get(target, property, receiver) {
      if (property === "slice") reads();
      return Reflect.get(target, property, receiver);
    }
  });
  const selectTarget = jest.fn();
  const view = (text: string) => <><span>{text}</span><EnemyRoster group={group} target={0} selectTarget={selectTarget} /></>;
  const { rerender, container } = render(view("before"));
  wait();
  const images = Array.from(container.querySelectorAll("img"));
  reads.mockClear();
  rerender(view("after"));
  expect(reads).not.toHaveBeenCalled();
  expect(Array.from(container.querySelectorAll("img"))).toEqual(images);
});


test("terrarium frames reuse measured sizes and release animation work on close", () => {
  const prototype = HTMLDialogElement.prototype;
  const originalShow = Object.getOwnPropertyDescriptor(prototype, "showModal");
  const originalClose = Object.getOwnPropertyDescriptor(prototype, "close");
  Object.defineProperty(prototype, "showModal", { configurable: true, value: function(this: HTMLDialogElement) { this.open = true; } });
  Object.defineProperty(prototype, "close", { configurable: true, value: function(this: HTMLDialogElement) { this.open = false; } });
  setCookie("fishingTerrarium", encodeURIComponent(JSON.stringify([fishPools[1][0].name])));
  const width = jest.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(640);
  const height = jest.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(320);
  const size = jest.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(48);
  const frames = jest.spyOn(window, "requestAnimationFrame");
  const { unmount } = render(<Terrarium />);
  try {
    wait();
    fireEvent.click(screen.getByText("Terrarium (1/5)"));
    expect(width).toHaveBeenCalled();
    width.mockClear(); height.mockClear(); size.mockClear();
    act(() => { jest.advanceTimersByTime(5000); });
    expect(frames.mock.calls.length).toBeGreaterThan(100);
    expect(width).not.toHaveBeenCalled();
    expect(height).not.toHaveBeenCalled();
    expect(size).not.toHaveBeenCalled();
    fireEvent(window, new Event("resize"));
    expect(width).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByText("Back to fishing"));
    frames.mockClear(); width.mockClear();
    act(() => { jest.advanceTimersByTime(5000); });
    fireEvent(window, new Event("resize"));
    expect(frames).not.toHaveBeenCalled();
    expect(width).not.toHaveBeenCalled();
  } finally {
    unmount();
    setCookie("fishingTerrarium", "", -1);
    if (originalShow) Object.defineProperty(prototype, "showModal", originalShow);
    else delete (prototype as Partial<HTMLDialogElement>).showModal;
    if (originalClose) Object.defineProperty(prototype, "close", originalClose);
    else delete (prototype as Partial<HTMLDialogElement>).close;
  }
});
