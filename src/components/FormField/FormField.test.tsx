import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { FormField } from "./FormField";

it("shares required labels, descriptions, errors, and caller-provided descriptions", () => {
  const ref = createRef<HTMLDivElement>();
  const { rerender } = render(<><p id="extra">Extra guidance.</p><FormField ref={ref} id="custom" label="Example" description="A hint." error="Fix this value." required describedBy="extra">
    {(control) => <input {...control} />}
  </FormField></>);
  const input = screen.getByRole("textbox", { name: "Example" });
  expect(input).toBeRequired();
  expect(input).toHaveAttribute("id", "custom");
  expect(input).toHaveAttribute("aria-invalid", "true");
  expect(input).toHaveAccessibleDescription("A hint. Fix this value. Extra guidance.");
  expect(ref.current).toContainElement(input);
  rerender(<FormField label="Example" id="custom">{(control) => <input {...control} />}</FormField>);
  expect(screen.getByRole("textbox", { name: "Example" })).not.toHaveAttribute("aria-invalid", "true");
  expect(screen.getByRole("textbox", { name: "Example" })).not.toHaveAttribute("aria-describedby");
});
