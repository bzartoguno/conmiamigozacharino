import { act, fireEvent, render, screen } from "@testing-library/react";
import App from "./App";
jest.mock("./Map", () => {
  const { Fishing } = require("./FishingPage");
  return { Map: () => <Fishing onBack={() => {}} /> };
});

test("fishing actions do not trigger the app's scroll reset; navigation still does", () => {
  jest.useFakeTimers();
  const scroll = jest.spyOn(window, "scrollTo").mockImplementation(() => {});
  const focus = jest.spyOn(HTMLElement.prototype, "focus");
  render(<App />);
  act(() => { jest.advanceTimersByTime(1000); });
  fireEvent.click(screen.getByText("Cast line"));
  expect(scroll).not.toHaveBeenCalled();
  expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  fireEvent.click(screen.getByRole("button", { name: "Lift bobber" }));
  expect(scroll).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("← Return to the map"));
  expect(scroll).toHaveBeenCalledTimes(1);
  jest.restoreAllMocks();
  jest.useRealTimers();
});
