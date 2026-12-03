import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { UserMenu } from "./UserMenu";

const items = [
  { id: "profile", label: "Profile" },
  { id: "disabled", label: "Unavailable", disabled: true },
  { id: "preferences", label: "Preferences" }
];

it("names the trigger independently of its decorative icon, initials or avatar", () => {
  const { rerender } = render(<UserMenu items={items} />);
  expect(screen.getByRole("button", { name: "User menu" })).toHaveAttribute("aria-haspopup", "menu");
  rerender(<UserMenu label="Alex's menu" icon="AB" items={items} />);
  const trigger = screen.getByRole("button", { name: "Alex's menu" });
  expect(trigger).toHaveTextContent("AB");
  expect(trigger.firstElementChild).toHaveAttribute("aria-hidden", "true");
  rerender(<UserMenu label="Alex's menu" icon={<img src="/avatar.png" alt="" />} items={items} />);
  expect(trigger.querySelector("img")).toHaveAttribute("src", "/avatar.png");
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
});

it("uses the shared avatar's photo fallback without changing the trigger's name", () => {
  const onError = vi.fn();
  render(<UserMenu label="Alex's menu" avatar={{ src: "/avatar.png", name: "Alex Brooks", imageProps: { onError } }} triggerProps={{ color: "purple" }} items={items} />);
  const trigger = screen.getByRole("button", { name: "Alex's menu" });
  expect(trigger.firstElementChild).toHaveClass("mx-avatar", "mx-user-menu-icon");
  expect(trigger.firstElementChild).toHaveAttribute("data-mx-color", "purple");
  fireEvent.error(trigger.querySelector("img")!);
  expect(onError).toHaveBeenCalledOnce();
  expect(trigger).toHaveTextContent("AB");
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
  fireEvent.click(trigger);
  expect(screen.getByRole("menu", { name: "Alex's menu" })).toBeInTheDocument();
});

it.each(["bottom", "top"] as const)("keeps the optional tail aligned when the menu opens on the %s side", (side) => {
  let anchorLeft = window.innerWidth - 84;
  const anchorTop = side === "top" ? window.innerHeight - 68 : 40;
  const measure = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    if (this.classList.contains("mx-user-menu-trigger")) return new DOMRect(anchorLeft, anchorTop, 44, 44);
    if (this.classList.contains("mx-anchored-panel")) return new DOMRect(0, 0, 240, 180);
    return new DOMRect();
  });
  try {
    render(<UserMenu tail align="start" items={items} />);
    fireEvent.click(screen.getByRole("button", { name: "User menu" }));
    const menu = screen.getByRole("menu");
    expect(menu).toHaveAttribute("data-mx-tail", "true");
    expect(menu).toHaveAttribute("data-mx-side", side);
    expect(menu.style.left).toBe(`${window.innerWidth - 252}px`);
    expect(menu.style.top).toBe(`${side === "top" ? anchorTop - 192 : anchorTop + 56}px`);
    expect(menu.style.getPropertyValue("--mx-anchored-tail-x")).toBe("190px");
    expect(menu.firstElementChild).toHaveClass("mx-anchored-content");
    expect(within(menu).getByRole("menuitem", { name: "Profile" })).toHaveFocus();
    anchorLeft = 200;
    fireEvent(window, new Event("resize"));
    expect(menu.style.left).toBe("200px");
    expect(menu.style.getPropertyValue("--mx-anchored-tail-x")).toBe("22px");
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(screen.getByRole("button", { name: "User menu" })).toHaveFocus();
  } finally { measure.mockRestore(); }
});

it("opens with the keyboard, skips disabled actions, selects and returns focus", () => {
  const onSelect = vi.fn();
  const onPreferences = vi.fn(() => expect(trigger).toHaveFocus());
  render(<UserMenu items={[...items.slice(0, 2), { ...items[2], onSelect: onPreferences }]} onSelect={onSelect} />);
  const trigger = screen.getByRole("button");
  fireEvent.keyDown(trigger, { key: "ArrowDown" });
  const menu = screen.getByRole("menu", { name: "User menu" });
  expect(trigger).toHaveAttribute("aria-controls", menu.id);
  expect(screen.getByRole("menuitem", { name: "Profile" })).toHaveFocus();
  fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
  expect(screen.getByRole("menuitem", { name: "Preferences" })).toHaveFocus();
  fireEvent.click(document.activeElement!);
  expect(onPreferences).toHaveBeenCalledOnce();
  expect(onSelect).toHaveBeenCalledWith("preferences");
  expect(trigger).toHaveFocus();
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
});

it("supports controlled state and forwards trigger and panel overrides", () => {
  const onOpenChange = vi.fn();
  const props = { items, open: false, onOpenChange, className: "custom-panel", triggerProps: { className: "custom-trigger", color: "pink" as const } };
  const { rerender } = render(<UserMenu {...props} />);
  const trigger = screen.getByRole("button");
  expect(trigger).toHaveClass("mx-user-menu-trigger", "custom-trigger");
  expect(trigger).toHaveAttribute("data-mx-color", "pink");
  fireEvent.click(trigger);
  expect(onOpenChange).toHaveBeenCalledWith(true);
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  rerender(<UserMenu {...props} open />);
  expect(screen.getByRole("menu")).toHaveClass("mx-user-menu", "custom-panel");
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  expect(onOpenChange).toHaveBeenLastCalledWith(false);
  expect(screen.getByRole("menu")).toBeInTheDocument();
  rerender(<UserMenu {...props} />);
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
});

it("honors disabled triggers and prevented trigger actions", () => {
  const { rerender } = render(<UserMenu items={items} triggerProps={{ disabled: true }} />);
  const trigger = screen.getByRole("button");
  expect(trigger).toBeDisabled();
  fireEvent.click(trigger);
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  rerender(<UserMenu items={items} triggerProps={{ onClick: (event) => event.preventDefault() }} />);
  fireEvent.click(trigger);
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
});

it("dismisses outside without stealing focus and cleans up its exit on unmount", () => {
  vi.useFakeTimers();
  const setTimer = vi.spyOn(globalThis, "setTimeout");
  const clearTimer = vi.spyOn(globalThis, "clearTimeout");
  try {
    const { container, unmount } = render(<><UserMenu items={items} /><button>Outside</button></>);
    const trigger = screen.getByRole("button", { name: "User menu" });
    fireEvent.keyDown(trigger, { key: "ArrowUp" });
    expect(screen.getByRole("menuitem", { name: "Preferences" })).toHaveFocus();
    act(() => screen.getByRole("button", { name: "Outside" }).focus());
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
    expect(container.querySelector('[role="menu"]')).toHaveAttribute("inert");
    const exitTimer = setTimer.mock.results[setTimer.mock.calls.findIndex(([, delay]) => delay === 160)].value;
    unmount();
    expect(clearTimer).toHaveBeenCalledWith(exitTimer);
    act(() => vi.runAllTimers());
  } finally { setTimer.mockRestore(); clearTimer.mockRestore(); vi.useRealTimers(); }
});

it("removes the menu immediately with reduced motion", () => {
  const original = window.matchMedia;
  window.matchMedia = vi.fn().mockReturnValue({ matches: true });
  try {
    const { container } = render(<UserMenu items={items} defaultOpen />);
    const menu = screen.getByRole("menu");
    expect(within(menu).getByRole("menuitem", { name: "Profile" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(container.querySelector('[role="menu"]')).toBeNull();
  } finally { window.matchMedia = original; }
});
