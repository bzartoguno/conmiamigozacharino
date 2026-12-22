import { flushSync } from "react-dom";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { FishingActions, FishingActionButton, FishingActionForm } from "./FishingActions";

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());
const wait = (ms = 1000) => act(() => { jest.advanceTimersByTime(ms); });

test("all options wait one second and share a lock, including keyboard submits", () => {
  const choose = jest.fn();
  const submit = jest.fn(event => event.preventDefault());
  render(<FishingActions>
    <FishingActionButton onClick={choose}>First</FishingActionButton>
    <FishingActionButton onClick={choose}>Second</FishingActionButton>
    <FishingActionForm aria-label="Action" onSubmit={submit}><FishingActionButton type="submit">Submit</FishingActionButton></FishingActionForm>
  </FishingActions>);
  const first = screen.getByText("First");
  const second = screen.getByText("Second");
  expect(first).toBeDisabled();
  wait(999);
  fireEvent.click(first);
  expect(choose).not.toHaveBeenCalled();
  wait(1);
  fireEvent.click(first);
  expect(choose).toHaveBeenCalledTimes(1);
  expect(second).toBeDisabled();
  fireEvent.click(second);
  fireEvent.submit(screen.getByRole("form"));
  expect(submit).not.toHaveBeenCalled();
  wait();
  fireEvent.submit(screen.getByRole("form"));
  expect(submit).toHaveBeenCalledTimes(1);
  fireEvent.submit(screen.getByRole("form"));
  expect(submit).toHaveBeenCalledTimes(1);
});

test("the live bobber is responsive during option cooldowns", () => {
  const lift = jest.fn();
  render(<FishingActions><button data-live-control onClick={lift}>Bobber</button></FishingActions>);
  fireEvent.click(screen.getByText("Bobber"));
  fireEvent.click(screen.getByText("Bobber"));
  expect(lift).toHaveBeenCalledTimes(2);
});


test("an accepted click still runs when React flushes before the bubble phase", () => {
  const choose = jest.fn();
  render(<FishingActions><FishingActionButton onClick={choose}>Cast</FishingActionButton></FishingActions>);
  wait();
  const button = screen.getByText("Cast");
  // Reproduce the browser event boundary between capture and bubble listeners.
  button.addEventListener("click", () => flushSync(() => {}));
  fireEvent.click(button);
  expect(choose).toHaveBeenCalledTimes(1);
  expect(button).toBeDisabled();
});
