import { fireEvent, render, screen } from "@testing-library/react";
import { Dropdown } from "./Dropdown";

describe("Dropdown", () => {
  it("owns its label, hint and error associations when field props are supplied", () => {
    render(<Dropdown label="Plan" description="Choose one." error="A plan is required." required options={[{ value: "", label: "Choose" }]} value="" onChange={() => undefined} />);
    const field = screen.getByRole("combobox", { name: "Plan" });
    expect(field).toHaveAccessibleDescription("Choose one. A plan is required.");
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(field).toBeRequired();
  });
  const options = [
    { label: "Primary", value: "primary" },
    { label: "Blue", value: "blue" }
  ];

  it("renders options", () => {
    render(<Dropdown options={options} value="primary" onChange={() => undefined} aria-label="Theme" />);

    expect(screen.getByRole("option", { name: "Primary" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Blue" })).toBeInTheDocument();
  });

  it("calls onChange with selected value", () => {
    const onChange = vi.fn();
    render(<Dropdown options={options} value="primary" onChange={onChange} aria-label="Theme" />);

    fireEvent.change(screen.getByRole("combobox", { name: "Theme" }), {
      target: { value: "blue" }
    });

    expect(onChange).toHaveBeenCalledWith("blue");
  });

  it("applies themed background styling", () => {
    render(<Dropdown options={options} value="primary" onChange={() => undefined} aria-label="Theme" />);

    expect(screen.getByRole("combobox", { name: "Theme" })).toHaveStyle(
      "background-color: var(--mx-text-input-bg, var(--mx-control-bg, var(--mx-color-surface, #ffffff)))"
    );
  });

  it("applies standardized focus ring", () => {
    render(<Dropdown options={options} value="primary" onChange={() => undefined} aria-label="Theme" />);

    const dropdown = screen.getByRole("combobox", { name: "Theme" });
    dropdown.focus();

    expect(dropdown).toHaveStyle("outline: 2px solid var(--mx-color-text, #1d3558)");
    expect(dropdown).toHaveStyle("outline-offset: 2px");
  });
});
