import { act, fireEvent, render, screen } from "@testing-library/react";
import { Toggle } from "./Toggle";

describe("Toggle", () => {
  it("submits checked values, validates required switches, and resets an external form", async () => {
    render(<><form id="toggle-form" data-testid="form" /><Toggle label="Updates" name="updates" value="enabled" form="toggle-form" required /></>);
    const form = screen.getByTestId("form") as HTMLFormElement;
    const toggle = screen.getByRole("switch", { name: "Updates" });
    expect(new FormData(form).has("updates")).toBe(false);
    expect(form.checkValidity()).toBe(false);
    expect(toggle).toHaveFocus();
    fireEvent.click(toggle);
    expect(form.checkValidity()).toBe(true);
    expect(new FormData(form).get("updates")).toBe("enabled");
    await act(async () => form.reset());
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(new FormData(form).has("updates")).toBe(false);
  });

  it("excludes disabled switches and preserves a controlled owner's value", () => {
    const onCheckedChange = vi.fn();
    render(<form data-testid="form"><Toggle label="Updates" name="updates" checked onCheckedChange={onCheckedChange} /><Toggle label="Unavailable" name="unavailable" checked disabled /></form>);
    fireEvent.click(screen.getByRole("switch", { name: "Updates" }));
    expect(onCheckedChange).toHaveBeenCalledWith(false);
    const data = new FormData(screen.getByTestId("form") as HTMLFormElement);
    expect(data.get("updates")).toBe("on");
    expect(data.has("unavailable")).toBe(false);
  });
  it("renders as a switch and reflects checked state", () => {
    render(<Toggle checked={true} onCheckedChange={() => undefined} ariaLabel="Theme mode" />);

    const toggle = screen.getByRole("switch", { name: "Theme mode" });
    expect(toggle).toHaveAttribute("aria-checked", "true");
  });

  it("calls onCheckedChange with inverted value when clicked", () => {
    const onCheckedChange = vi.fn();
    render(<Toggle checked={false} onCheckedChange={onCheckedChange} ariaLabel="Theme mode" />);

    fireEvent.click(screen.getByRole("switch", { name: "Theme mode" }));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("preserves native click callbacks while changing state", () => {
    const onClick = vi.fn();
    const onCheckedChange = vi.fn();
    render(<Toggle checked={false} onCheckedChange={onCheckedChange} onClick={onClick} ariaLabel="Sound" />);
    fireEvent.click(screen.getByRole("switch"));
    expect(onClick).toHaveBeenCalledOnce();
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("shows rounded focus ring on focus", () => {
    render(<Toggle checked={false} onCheckedChange={() => undefined} ariaLabel="Theme mode" />);

    const toggle = screen.getByRole("switch", { name: "Theme mode" });
    toggle.focus();

    expect(toggle).toHaveStyle("border-radius: 999px");
    expect(toggle).toHaveStyle("outline: 2px solid var(--mx-color-text, #1d3558)");
    expect(toggle).toHaveStyle("outline-offset: 2px");
  });
});
