import { createRef } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { AvatarGroup, type AvatarGroupItem } from "./AvatarGroup";

const items: readonly AvatarGroupItem[] = [
  { id: "alex", name: "Alex Brooks" },
  { id: "jordan", name: "Jordan Diaz", color: "green" },
  { id: "sam", name: "Sam Rivera" },
  { id: "casey", name: "Casey Chen" },
  { id: "taylor", name: "Taylor Singh" }
];

it("names visible people and opens the overflow from the keyboard without submitting", () => {
  const submit = vi.fn((event) => event.preventDefault());
  const ref = createRef<HTMLDivElement>();
  render(<form onSubmit={submit}><AvatarGroup ref={ref} items={items} max={2} aria-label="Contributors" /></form>);
  const group = screen.getByRole("group", { name: "Contributors" });
  expect(ref.current).toBe(group);
  expect(within(group).getAllByRole("img")).toHaveLength(2);
  expect(within(group).getAllByRole("img").map((avatar) => avatar.getAttribute("aria-label"))).toEqual(["Alex Brooks", "Jordan Diaz"]);
  expect(screen.getByRole("img", { name: "Alex Brooks" })).toHaveTextContent("AB");
  expect(screen.queryByText("Sam Rivera")).not.toBeInTheDocument();
  const trigger = within(group).getByRole("button", { name: "Show 3 more people" });
  expect(trigger).toHaveTextContent("+3");
  act(() => trigger.focus());
  // Native buttons dispatch a click for Enter/Space activation.
  fireEvent.click(trigger, { detail: 0 });
  const popup = screen.getByRole("dialog", { name: "More people" });
  expect(popup).toHaveFocus();
  expect(popup).toHaveAttribute("data-mx-tail", "true");
  expect(within(popup).getAllByRole("listitem")).toHaveLength(3);
  for (const name of ["Sam Rivera", "Casey Chen", "Taylor Singh"]) expect(within(popup).getByText(name)).toBeInTheDocument();
  expect(within(popup).queryByRole("img")).not.toBeInTheDocument();
  expect(submit).not.toHaveBeenCalled();
  fireEvent.keyDown(popup, { key: "Escape" });
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
  fireEvent.click(trigger);
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  expect(submit).not.toHaveBeenCalled();
});

it("keeps all people visible when they fit, and updates the count and members when props change", () => {
  const { rerender } = render(<AvatarGroup items={items.slice(0, 2)} max={2} size="lg" color="purple" overlap={false} />);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  expect(screen.getByRole("img", { name: "Alex Brooks" })).toHaveAttribute("data-mx-color", "purple");
  expect(screen.getByRole("img", { name: "Jordan Diaz" })).toHaveAttribute("data-mx-color", "green");
  expect(screen.getByRole("img", { name: "Alex Brooks" })).toHaveAttribute("data-mx-size", "lg");
  expect(screen.getByRole("group")).not.toHaveAttribute("data-mx-overlap");
  rerender(<AvatarGroup items={items} max={4} overflowLabel="Other contributors" />);
  expect(screen.getByRole("group")).toHaveAttribute("data-mx-overlap", "true");
  const trigger = screen.getByRole("button", { name: "Show 1 more person" });
  fireEvent.click(trigger);
  expect(screen.getByRole("dialog", { name: "Other contributors" })).toHaveTextContent("Taylor Singh");
  rerender(<AvatarGroup items={items} max={5} />);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getAllByRole("img")).toHaveLength(5);
});

it("handles empty groups and bounds the visible limit", () => {
  const { container, rerender } = render(<AvatarGroup items={[]} />);
  expect(container).toBeEmptyDOMElement();
  rerender(<AvatarGroup items={items} max={0} />);
  expect(screen.getAllByRole("img")).toHaveLength(1);
  expect(screen.getByRole("button", { name: "Show 4 more people" })).toBeInTheDocument();
  rerender(<AvatarGroup items={items} max={Infinity} />);
  expect(screen.getAllByRole("img")).toHaveLength(5);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

it("dismisses outside without taking focus and clears its exit timer on unmount", () => {
  vi.useFakeTimers();
  const setTimer = vi.spyOn(globalThis, "setTimeout");
  const clearTimer = vi.spyOn(globalThis, "clearTimeout");
  try {
    const { unmount } = render(<><AvatarGroup items={items} max={1} /><button>Outside</button></>);
    fireEvent.click(screen.getByRole("button", { name: "Show 4 more people" }));
    act(() => screen.getByRole("button", { name: "Outside" }).focus());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
    const exit = setTimer.mock.results[setTimer.mock.calls.findIndex(([, delay]) => delay === 160)].value;
    unmount();
    expect(clearTimer).toHaveBeenCalledWith(exit);
  } finally { setTimer.mockRestore(); clearTimer.mockRestore(); vi.useRealTimers(); }
});

it("removes the popover immediately with reduced motion", () => {
  const original = window.matchMedia;
  window.matchMedia = vi.fn().mockReturnValue({ matches: true });
  try {
    const { container } = render(<AvatarGroup items={items} max={1} />);
    const trigger = screen.getByRole("button", { name: "Show 4 more people" });
    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(trigger).toHaveFocus();
  } finally { window.matchMedia = original; }
});
