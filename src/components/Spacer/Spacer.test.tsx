import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { Spacer } from "./Spacer";

it("opts into a decorative line without changing the default spacer", () => {
  const { rerender } = render(<Spacer data-testid="spacer" />);
  const spacer = screen.getByTestId("spacer");
  expect(spacer).not.toHaveAttribute("data-mx-line");
  rerender(<Spacer line height={0.75} data-testid="spacer" />);
  expect(spacer).toHaveAttribute("data-mx-line", "true");
  expect(spacer).toHaveAttribute("data-mx-direction", "vertical");
  expect(spacer).toHaveAttribute("aria-hidden", "true");
  expect(spacer.style.getPropertyValue("--mx-spacer-height")).toBe("0.75");
  expect(spacer).not.toHaveAttribute("tabindex");
});

it("supports horizontal dividers, custom colors, refs, and explicit style precedence", () => {
  const ref = createRef<HTMLSpanElement>();
  render(<Spacer line width={1} height={2} lineColor="#5f4a89" ref={ref}
    sx={{ "--mx-spacer-line-color": "#123456" } as React.CSSProperties}
    style={{ "--mx-spacer-line-color": "#abcdef" } as React.CSSProperties} data-testid="spacer" />);
  const spacer = screen.getByTestId("spacer");
  expect(ref.current).toBe(spacer);
  expect(spacer).toHaveAttribute("data-mx-direction", "horizontal");
  expect(spacer.style.getPropertyValue("--mx-spacer-width")).toBe("1");
  expect(spacer.style.getPropertyValue("--mx-spacer-height")).toBe("2");
  expect(spacer.style.getPropertyValue("--mx-spacer-line-color")).toBe("#abcdef");
  expect(spacer).not.toHaveAttribute("lineColor");
});
