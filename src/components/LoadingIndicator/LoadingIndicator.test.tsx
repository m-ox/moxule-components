import { render, screen } from "@testing-library/react";
import { LoadingIndicator } from "./LoadingIndicator";

it("announces a loading message once and hides the decorative dots", () => {
  const { container, rerender } = render(<LoadingIndicator label="Saving your draft…" />);
  expect(screen.getByRole("status")).toHaveTextContent("Saving your draft…");
  expect(container.querySelector('[aria-hidden="true"]')?.children).toHaveLength(3);
  rerender(<LoadingIndicator label="Uploading…" size="sm" />);
  expect(screen.getAllByRole("status")).toHaveLength(1);
  expect(screen.getByRole("status")).toHaveTextContent("Uploading…");
});
