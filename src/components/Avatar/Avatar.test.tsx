import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { Avatar } from "./Avatar";
import { ThemeProvider } from "../../theme/ThemeProvider";
import { themeTokens, type ThemeName } from "../../theme/theme";

it("keeps one accessible identity when a photo fails and calls the native error handler", () => {
  const ref = createRef<HTMLSpanElement>();
  const onError = vi.fn();
  const onLoad = vi.fn();
  const { container } = render(<Avatar ref={ref} name="Alex Brooks" src="/avatar.png" imageProps={{ onError, onLoad, loading: "lazy" }} />);
  const avatar = screen.getByRole("img", { name: "Alex Brooks" });
  expect(ref.current).toBe(avatar);
  expect(screen.getAllByRole("img")).toHaveLength(1);
  const photo = container.querySelector("img")!;
  expect(photo).toHaveAttribute("alt", "");
  expect(photo).toHaveAttribute("loading", "lazy");
  fireEvent.load(photo);
  expect(onLoad).toHaveBeenCalledOnce();
  fireEvent.error(photo);
  expect(onError).toHaveBeenCalledOnce();
  expect(onError.mock.calls[0][0].target).toBe(photo);
  expect(screen.getByRole("img", { name: "Alex Brooks" })).toBe(avatar);
  expect(avatar).toHaveTextContent("AB");
  expect(avatar.querySelector("img")).toBeNull();
});

it.each([
  ["  Alex   Morgan Brooks  ", "AB"],
  ["Étoile", "É"],
  ["李 小龙", "李小"]
])("derives initials from %s", (name, initials) => {
  render(<Avatar name={name} />);
  expect(screen.getByRole("img")).toHaveTextContent(initials);
});

it("supports explicit initials, icons, accessible labels, and decorative use", () => {
  const { rerender, container } = render(<Avatar name="Alex Brooks" initials="MX" aria-label="Project owner" />);
  expect(screen.getByRole("img", { name: "Project owner" })).toHaveTextContent("MX");
  rerender(<Avatar name="Alex Brooks" icon={<span>Custom icon</span>} />);
  expect(screen.getByRole("img", { name: "Alex Brooks" })).toHaveTextContent("Custom icon");
  rerender(<Avatar />);
  expect(screen.getByRole("img", { name: "User avatar" }).querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  rerender(<Avatar decorative name="Alex Brooks" src="/photo.png" />);
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
  fireEvent.error(container.querySelector("img")!);
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
  expect(container.querySelector(".mx-avatar")).toHaveTextContent("AB");
  expect(container.querySelector(".mx-avatar")).not.toHaveAttribute("aria-label");
});

it("retries changed image resources without remounting the avatar", () => {
  const { rerender, container } = render(<Avatar name="Alex Brooks" src="/first.png" />);
  const avatar = screen.getByRole("img");
  fireEvent.error(container.querySelector("img")!);
  rerender(<Avatar name="Alex Brooks" src="/second.png" />);
  expect(screen.getByRole("img")).toBe(avatar);
  expect(container.querySelector("img")).toHaveAttribute("src", "/second.png");
  fireEvent.error(container.querySelector("img")!);
  rerender(<Avatar name="Alex Brooks" src="/first.png" />);
  expect(container.querySelector("img")).toHaveAttribute("src", "/first.png");
  fireEvent.error(container.querySelector("img")!);
  rerender(<Avatar name="Alex Brooks" src="/first.png" imageProps={{ srcSet: "/first-2x.png 2x" }} />);
  expect(container.querySelector("img")).toHaveAttribute("srcset", "/first-2x.png 2x");
});

it("supports responsive image sources without src and preserves custom classes, styles and labels", () => {
  const { container } = render(<><span id="person">Alex Brooks</span><Avatar aria-labelledby="person" size="lg" class="custom" className="another"
    sx={{ width: "60px" }} style={{ width: "70px" }} imageProps={{ srcSet: "/photo.png 1x", sizes: "70px", className: "portrait" }} /></>);
  const avatar = screen.getByRole("img", { name: "Alex Brooks" });
  expect(avatar).not.toHaveAttribute("aria-label");
  expect(avatar).toHaveClass("mx-avatar", "custom", "another");
  expect(avatar).toHaveAttribute("data-mx-size", "lg");
  expect(avatar).toHaveStyle({ width: "70px" });
  expect(container.querySelector("img")).toHaveClass("mx-avatar-image", "portrait");
});

it.each(["light", "dark"] as const)("uses every explicit palette in %s mode without inline colors", (mode) => {
  const { container } = render(<ThemeProvider mode={mode}>
    {(Object.keys(themeTokens) as ThemeName[]).map((color) => <Avatar key={color} name={color} color={color} />)}
  </ThemeProvider>);
  for (const color of Object.keys(themeTokens) as ThemeName[]) {
    const avatar = screen.getByRole("img", { name: color });
    const css = getComputedStyle(avatar);
    expect(avatar).toHaveAttribute("data-mx-color-mode", mode);
    expect(css.getPropertyValue("--mx-avatar-theme-bg")).toBe(themeTokens[color][mode].buttonSecondaryBg);
    expect(css.getPropertyValue("--mx-avatar-theme-bg-hover")).toBe(themeTokens[color][mode].buttonSecondaryBgHover);
    expect(css.getPropertyValue("--mx-avatar-theme-text")).toBe(themeTokens[color][mode].buttonSecondaryText);
  }
  expect(container.querySelectorAll("[style]")).toHaveLength(0);
});
