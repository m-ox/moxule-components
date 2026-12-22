import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { SectionNav } from "./SectionNav";

const items = ["One", "Two", "Three", "Four", "Five"].map((label) => ({ id: label.toLowerCase(), label, href: `#${label}` }));
const links = () => screen.getAllByRole("link").map((link) => link.textContent);
const screenWidth = (compact: boolean) => vi.stubGlobal("matchMedia", () => ({ matches: compact, addEventListener() {}, removeEventListener() {} }));

afterEach(() => vi.unstubAllGlobals());

it("shows every section and no arrow on a wide screen", () => {
  screenWidth(false);
  render(<SectionNav label="Sections" items={items} current="two" />);
  expect(links()).toHaveLength(5);
  expect(screen.getByRole("link", { name: "Two" })).toHaveAttribute("aria-current", "page");
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

it("shows three at a time on a phone, with an arrow to the rest and back", () => {
  screenWidth(true);
  render(<SectionNav label="Sections" items={items} current="one" />);
  expect(links()).toEqual(["One", "Two", "Three"]);
  fireEvent.click(screen.getByRole("button", { name: "More sections" }));
  expect(links()).toEqual(["Four", "Five"]);
  fireEvent.click(screen.getByRole("button", { name: "Previous sections" }));
  expect(links()).toEqual(["One", "Two", "Three"]);
});

it("opens on the current section and reports navigation", () => {
  screenWidth(true);
  const onNavigate = vi.fn((_item, event) => event.preventDefault());
  render(<SectionNav label="Sections" items={items} current="five" onNavigate={onNavigate} />);
  expect(links()).toEqual(["Four", "Five"]);
  fireEvent.click(screen.getByRole("link", { name: "Four" }));
  expect(onNavigate.mock.calls[0][0].id).toBe("four");
});
