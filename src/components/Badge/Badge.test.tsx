import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { Badge } from "./Badge";
import { ThemeProvider } from "../../theme/ThemeProvider";
import { deriveThemeFromColor, themeTokens, type ThemeName } from "../../theme/theme";

it("renders an informational label with native span props and a stable ref", () => {
  const ref = createRef<HTMLSpanElement>();
  const { rerender } = render(<Badge ref={ref} id="draft" className="first" class="second" aria-label="Draft document">Draft</Badge>);
  const badge = screen.getByText("Draft");
  expect(badge.tagName).toBe("SPAN");
  expect(ref.current).toBe(badge);
  expect(badge).toHaveClass("mx-badge", "first", "second");
  expect(badge).toHaveAttribute("id", "draft");
  expect(badge).toHaveAccessibleName("Draft document");
  expect(badge).not.toHaveAttribute("tabindex");
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
  rerender(<Badge ref={ref} color="green" role="status" aria-live="polite">Published</Badge>);
  expect(screen.getByRole("status")).toBe(badge);
  expect(ref.current).toBe(badge);
  expect(badge).toHaveTextContent("Published");
  expect(badge).toHaveAttribute("aria-live", "polite");
  expect(badge).not.toHaveAttribute("color");
});

it.each(["light", "dark"] as const)("maps every color prop to its %s theme palette without inline colors", (mode) => {
  const { container } = render(<ThemeProvider mode={mode}>
    {(Object.keys(themeTokens) as ThemeName[]).map((color) => <Badge key={color} color={color}>{color}</Badge>)}
  </ThemeProvider>);
  for (const color of Object.keys(themeTokens) as ThemeName[]) {
    const badge = screen.getByText(color);
    expect(badge).toHaveAttribute("data-mx-color", color);
    expect(badge).toHaveAttribute("data-mx-color-mode", mode);
    const css = getComputedStyle(badge);
    expect(css.getPropertyValue("--mx-badge-theme-bg")).toBe(themeTokens[color][mode].buttonSecondaryBg);
    expect(css.getPropertyValue("--mx-badge-theme-text")).toBe(themeTokens[color][mode].buttonSecondaryText);
  }
  expect(container.querySelectorAll("[style]")).toHaveLength(0);
});

it("normalizes custom hex colors and updates their derived fill and text when mode changes", () => {
  const { rerender } = render(<ThemeProvider mode="light"><Badge color="#AbC">Custom</Badge></ThemeProvider>);
  const badge = screen.getByText("Custom");
  for (const mode of ["light", "dark"] as const) {
    rerender(<ThemeProvider mode={mode}><Badge color="#AbC">Custom</Badge></ThemeProvider>);
    expect(screen.getByText("Custom")).toBe(badge);
    const tokens = deriveThemeFromColor("#aabbcc", mode);
    expect(badge.style.getPropertyValue("--mx-badge-bg")).toBe(tokens.buttonSecondaryBg);
    expect(badge.style.getPropertyValue("--mx-badge-text")).toBe(tokens.buttonSecondaryText);
    expect(badge).not.toHaveAttribute("data-mx-color");
    expect(badge).not.toHaveAttribute("color");
  }
});

it("clears custom colors when switching to a named palette or inheriting the surrounding palette", () => {
  const example = (color?: string) => <ThemeProvider theme="pink"><Badge color={color}>Category</Badge></ThemeProvider>;
  const { rerender } = render(example("#c97b98"));
  const badge = screen.getByText("Category");
  expect(badge.style.getPropertyValue("--mx-badge-bg")).not.toBe("");
  rerender(example("green"));
  expect(badge.style.getPropertyValue("--mx-badge-bg")).toBe("");
  expect(badge.style.getPropertyValue("--mx-badge-text")).toBe("");
  expect(badge).toHaveAttribute("data-mx-color", "green");
  rerender(example());
  expect(badge).not.toHaveAttribute("data-mx-color");
  expect(badge).not.toHaveAttribute("data-mx-color-mode");
  rerender(example("not-a-color"));
  expect(badge).not.toHaveAttribute("data-mx-color");
  expect(badge.style.getPropertyValue("--mx-badge-bg")).toBe("");
  expect(badge.style.getPropertyValue("--mx-badge-text")).toBe("");
});

it("keeps explicit style overrides ahead of derived colors and sx", () => {
  render(<Badge color="#c97b98" sx={{ color: "blue", padding: "1rem" }} style={{ color: "red", padding: ".5rem" }}>Custom</Badge>);
  expect(screen.getByText("Custom")).toHaveStyle({ color: "rgb(255, 0, 0)", padding: ".5rem" });
});
