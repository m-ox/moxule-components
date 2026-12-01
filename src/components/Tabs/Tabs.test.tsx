import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { Tabs } from "./Tabs";

const items = [
  { id: "one", label: "Overview", content: <input aria-label="Draft" defaultValue="Keep me" /> },
  { id: "two", label: "Unavailable", content: "Hidden", disabled: true },
  { id: "three", label: "Details", content: "More details" }
];

it("connects tabs and panels and preserves inactive form state", () => {
  render(<Tabs label="Views" items={items} />);
  expect(screen.getByRole("tablist", { name: "Views" })).toBeInTheDocument();
  const overview = screen.getByRole("tab", { name: "Overview" });
  expect(overview).toHaveAttribute("aria-controls", screen.getByRole("tabpanel").id);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "My draft" } });
  fireEvent.click(screen.getByRole("tab", { name: "Details" }));
  expect(screen.getByRole("tabpanel", { name: "Details" })).toHaveTextContent("More details");
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  fireEvent.click(overview);
  expect(screen.getByRole("textbox")).toHaveValue("My draft");
});

it("navigates with arrows, Home and End, skipping disabled tabs and wrapping", () => {
  render(<Tabs label="Views" items={items} />);
  const first = screen.getByRole("tab", { name: "Overview" });
  const last = screen.getByRole("tab", { name: "Details" });
  fireEvent.keyDown(first, { key: "ArrowRight" });
  expect(last).toHaveFocus(); expect(last).toHaveAttribute("aria-selected", "true");
  fireEvent.keyDown(last, { key: "ArrowRight" }); expect(first).toHaveFocus();
  fireEvent.keyDown(first, { key: "End" }); expect(last).toHaveFocus();
  fireEvent.keyDown(last, { key: "Home" }); expect(first).toHaveFocus();
  expect(first).toHaveAttribute("tabindex", "0");
  expect(last).toHaveAttribute("tabindex", "-1");
});

it("supports controlled selection and manual activation", () => {
  const onValueChange = vi.fn();
  render(<Tabs label="Views" items={items} activation="manual" value="one" onValueChange={onValueChange} />);
  const first = screen.getByRole("tab", { name: "Overview" });
  const last = screen.getByRole("tab", { name: "Details" });
  fireEvent.keyDown(first, { key: "ArrowRight" });
  expect(last).toHaveFocus(); expect(onValueChange).not.toHaveBeenCalled();
  fireEvent.click(last);
  expect(onValueChange).toHaveBeenCalledWith("three");
  expect(first).toHaveAttribute("aria-selected", "true");
});

it("defaults to the first enabled tab", () => {
  render(<Tabs label="Views" items={[{ ...items[0], disabled: true }, items[2]]} />);
  expect(screen.getByRole("tab", { name: "Details" })).toHaveAttribute("aria-selected", "true");
});
