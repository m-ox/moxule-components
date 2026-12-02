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
