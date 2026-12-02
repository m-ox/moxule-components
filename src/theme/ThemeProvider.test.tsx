import { render, screen } from "@testing-library/react";
import { Button } from "../components/Button/Button";
import { ThemeProvider } from "./ThemeProvider";

describe("ThemeProvider", () => {
  it("applies mode and theme markers", () => {
    render(
      <ThemeProvider mode="dark" theme="tertiary" data-testid="theme-root">
        <Button>Action</Button>
      </ThemeProvider>
    );

    const root = screen.getByTestId("theme-root");
    expect(root).toHaveAttribute("data-mx-mode", "dark");
    expect(root).toHaveAttribute("data-mx-theme", "tertiary");
  });

  it("supports custom token overrides", () => {
    render(
      <ThemeProvider customTokens={{ buttonPrimaryBg: "#ff0000" }} data-testid="theme-root">
        <Button>Action</Button>
      </ThemeProvider>
    );

    const root = screen.getByTestId("theme-root");
    expect(root).toHaveStyle("--mx-button-primary-bg: #ff0000");
    expect(root).toHaveStyle("--mx-page-shell-bg: #ffeff7");
  });
});

it("falls back to the preset for a malformed custom base color", () => {
  const { rerender } = render(<ThemeProvider theme="green" primaryColor="not a hex" data-testid="provider"><Button>Action</Button></ThemeProvider>);
  expect(screen.getByTestId("provider")).toHaveAttribute("data-mx-theme", "green");
  expect((screen.getByTestId("provider") as HTMLElement).style.length).toBe(0);
  rerender(<ThemeProvider theme="green" primaryColor="#abc" data-testid="provider"><Button>Action</Button></ThemeProvider>);
  expect(screen.getByTestId("provider")).toHaveStyle("--mx-button-primary-bg: #aabbcc");
});

it("keeps backdrop and navbar independent from foreground controls", () => {
  const { rerender } = render(<ThemeProvider theme="purple" backdropTheme="green" data-testid="split"><Button>Action</Button></ThemeProvider>);
  const root = screen.getByTestId("split");
  const chrome = root.style.getPropertyValue("--mx-color-chrome-bg");
  const backdrop = root.style.getPropertyValue("--mx-page-shell-bg");
  expect(root).toHaveStyle("--mx-color-chrome-bg: #0f7d72");
  rerender(<ThemeProvider theme="pink" backdropTheme="green" data-testid="split"><Button>Action</Button></ThemeProvider>);
  expect(root.style.getPropertyValue("--mx-color-chrome-bg")).toBe(chrome);
  expect(root.style.getPropertyValue("--mx-page-shell-bg")).toBe(backdrop);
  const controls = root.style.getPropertyValue("--mx-button-secondary-bg");
  const inset = root.style.getPropertyValue("--mx-control-bg");
  rerender(<ThemeProvider theme="pink" backdropColor="#5f4a89" data-testid="split"><Button>Action</Button></ThemeProvider>);
  expect(root).toHaveStyle("--mx-color-chrome-bg: #5f4a89");
  expect(root.style.getPropertyValue("--mx-button-secondary-bg")).toBe(controls);
  expect(root.style.getPropertyValue("--mx-control-bg")).toBe(inset);
});

it("keeps explicit token overrides above both palettes", () => {
  render(<ThemeProvider theme="pink" backdropTheme="green" customTokens={{ chromeBg: "#123456", pageShellBg: "#ffffff" }} data-testid="split"><Button>Action</Button></ThemeProvider>);
  expect(screen.getByTestId("split")).toHaveStyle("--mx-color-chrome-bg: #123456");
  expect(screen.getByTestId("split")).toHaveStyle("--mx-page-shell-bg: #ffffff");
});

it("defaults accents to Tertiary and keeps accent changes independent", () => {
  const { rerender } = render(<ThemeProvider theme="purple" backdropTheme="green" data-testid="accent"><Button>Action</Button></ThemeProvider>);
  const root = screen.getByTestId("accent");
  expect(root).toHaveAttribute("data-mx-accent-theme", "tertiary");
  const foreground = root.style.getPropertyValue("--mx-button-primary-bg");
  const navbar = root.style.getPropertyValue("--mx-color-chrome-bg");
  const oldAccent = root.style.getPropertyValue("--mx-accent-text");
  rerender(<ThemeProvider theme="purple" backdropTheme="green" accentTheme="pink" data-testid="accent"><Button>Action</Button></ThemeProvider>);
  expect(root).toHaveAttribute("data-mx-accent-theme", "pink");
  expect(root.style.getPropertyValue("--mx-button-primary-bg")).toBe(foreground);
  expect(root.style.getPropertyValue("--mx-color-chrome-bg")).toBe(navbar);
  expect(root.style.getPropertyValue("--mx-accent-text")).not.toBe(oldAccent);
});
