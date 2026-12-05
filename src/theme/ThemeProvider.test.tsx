import { renderToString } from "react-dom/server";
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
  const chrome = getComputedStyle(root).getPropertyValue("--mx-color-chrome-bg");
  const backdrop = getComputedStyle(root).getPropertyValue("--mx-page-shell-bg");
  expect(root).toHaveStyle("--mx-color-chrome-bg: #0f7d72");
  rerender(<ThemeProvider theme="pink" backdropTheme="green" data-testid="split"><Button>Action</Button></ThemeProvider>);
  expect(getComputedStyle(root).getPropertyValue("--mx-color-chrome-bg")).toBe(chrome);
  expect(getComputedStyle(root).getPropertyValue("--mx-page-shell-bg")).toBe(backdrop);
  const controls = getComputedStyle(root).getPropertyValue("--mx-button-secondary-bg");
  const inset = getComputedStyle(root).getPropertyValue("--mx-control-bg");
  rerender(<ThemeProvider theme="pink" backdropColor="#5f4a89" data-testid="split"><Button>Action</Button></ThemeProvider>);
  expect(root).toHaveStyle("--mx-color-chrome-bg: #5f4a89");
  expect(getComputedStyle(root).getPropertyValue("--mx-button-secondary-bg")).toBe(controls);
  expect(getComputedStyle(root).getPropertyValue("--mx-control-bg")).toBe(inset);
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
  const foreground = getComputedStyle(root).getPropertyValue("--mx-button-primary-bg");
  const navbar = getComputedStyle(root).getPropertyValue("--mx-color-chrome-bg");
  const oldAccent = getComputedStyle(root).getPropertyValue("--mx-accent-text");
  rerender(<ThemeProvider theme="purple" backdropTheme="green" accentTheme="pink" data-testid="accent"><Button>Action</Button></ThemeProvider>);
  expect(root).toHaveAttribute("data-mx-accent-theme", "pink");
  expect(getComputedStyle(root).getPropertyValue("--mx-button-primary-bg")).toBe(foreground);
  expect(getComputedStyle(root).getPropertyValue("--mx-color-chrome-bg")).toBe(navbar);
  expect(getComputedStyle(root).getPropertyValue("--mx-accent-text")).not.toBe(oldAccent);
});

it("keeps customized theme variables out of the wrapper style attribute", () => {
  const { rerender, unmount } = render(<ThemeProvider primaryColor="#7553ad" accentColor="#7553ad" customTokens={{errorBg:'#b3261e'}} data-testid="custom"><Button>Action</Button></ThemeProvider>);
  const root=screen.getByTestId('custom');
  expect(root).not.toHaveAttribute('style');
  expect(getComputedStyle(root).getPropertyValue('--mx-button-primary-bg')).toBe('#7553ad');
  expect(getComputedStyle(root).getPropertyValue('--mx-status-error-bg')).toBe('#b3261e');
  expect(root.querySelector('style')?.textContent).not.toContain('--mx-status-success-bg');
  rerender(<ThemeProvider primaryColor="#479c85" style={{padding:'2rem'}} data-testid="custom"><Button>Action</Button></ThemeProvider>);
  expect(getComputedStyle(root).getPropertyValue('--mx-button-primary-bg')).toBe('#479c85');
  expect(root.style.length).toBe(1);expect(root).toHaveStyle({padding:'2rem'});
  unmount();expect(document.querySelector('style[data-mx-theme-variables]')).toBeNull();
});
it("isolates custom rules between nested and sibling providers", () => {
  render(<><ThemeProvider primaryColor="#7553ad" data-testid="outer"><ThemeProvider primaryColor="#479c85" data-testid="inner"><Button>Nested</Button></ThemeProvider></ThemeProvider><ThemeProvider primaryColor="#b88736" data-testid="sibling"><Button>Sibling</Button></ThemeProvider></>);
  for(const [id,color] of [['outer','#7553ad'],['inner','#479c85'],['sibling','#b88736']]) {
    const root=screen.getByTestId(id);expect(root).not.toHaveAttribute('style');
    expect(getComputedStyle(root).getPropertyValue('--mx-button-primary-bg')).toBe(color);
  }
});

it("includes scoped custom styles in server markup", () => {
  const html=renderToString(<ThemeProvider primaryColor="#7553ad"><Button>Action</Button></ThemeProvider>);
  expect(html).toContain('data-mx-theme-variables=');
  expect(html).toContain('--mx-button-primary-bg: #7553ad;');
  expect(html).not.toContain(' style=');
});

it('injects scoped radius variables and validates updates without inline overrides',()=>{
 const view=render(<ThemeProvider radii={{detail:4,inset:12,control:12,panel:20}} data-testid="radius-root"><Button>Action</Button></ThemeProvider>);
 const root=screen.getByTestId('radius-root');expect(root).not.toHaveAttribute('style');
 expect(getComputedStyle(root).getPropertyValue('--mx-inset-radius')).toBe('12px');
 view.rerender(<ThemeProvider radii={{inset:6,control:-1,panel:Infinity}} data-testid="radius-root"><Button>Action</Button></ThemeProvider>);
 expect(getComputedStyle(root).getPropertyValue('--mx-inset-radius')).toBe('6px');
 expect(root.querySelector('style')?.textContent).not.toContain('--mx-control-radius');
 expect(root.querySelector('style')?.textContent).not.toContain('Infinity');
});
