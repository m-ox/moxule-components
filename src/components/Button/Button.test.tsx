import { fireEvent, render, screen } from "@testing-library/react";
import { Button } from "./Button";

describe("Button", () => {
  it("announces pending state and blocks repeated actions while loading", () => {
    const onClick = vi.fn();
    render(<Button loading loadingLabel="Saving…" onClick={onClick}>Save</Button>);
    const button = screen.getByRole("button", { name: "Saving…" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
  it("accepts an icon on either side while keeping its text name and native behavior", () => {
    const onClick = vi.fn();
    const { rerender } = render(<Button icon={<svg data-testid="icon" />} onClick={onClick}>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button.firstElementChild).toHaveAttribute("aria-hidden", "true");
    button.click(); expect(onClick).toHaveBeenCalledOnce();
    rerender(<Button icon={<svg data-testid="icon" />} iconPosition="end" disabled>Save</Button>);
    expect(button.lastElementChild).toContainElement(screen.getByTestId("icon"));
    button.click(); expect(onClick).toHaveBeenCalledOnce();
  });
  it("renders children", () => {
    render(<Button>Press me</Button>);
    expect(screen.getByRole("button", { name: "Press me" })).toBeInTheDocument();
  });

  it("respects disabled state", () => {
    render(<Button disabled>Cannot press</Button>);
    expect(screen.getByRole("button", { name: "Cannot press" })).toBeDisabled();
  });

  it("applies standardized focus ring", () => {
    render(<Button>Focusable</Button>);
    const button = screen.getByRole("button", { name: "Focusable" });

    button.focus();

    expect(button).toHaveStyle("outline: 2px solid var(--mx-color-text, #1d3558)");
    expect(button).toHaveStyle("outline-offset: 2px");
  });
});
