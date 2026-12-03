import { act, fireEvent, render, screen } from "@testing-library/react";
import { Slider } from "./Slider";

it("labels and describes a native slider, submits its value, and resets", async () => {
  const onChange = vi.fn();
  render(<form data-testid="form"><Slider label="Volume" name="volume" defaultValue={25} step={5} description="Choose a level." onChange={onChange} formatValue={(value) => `${value}%`} /></form>);
  const slider = screen.getByRole("slider", { name: "Volume" });
  expect(slider).toHaveAccessibleDescription("Choose a level.");
  fireEvent.change(slider, { target: { value: "65" } });
  expect(onChange).toHaveBeenCalledWith(65);
  expect(slider).toHaveAttribute("aria-valuetext", "65%");
  expect(new FormData(screen.getByTestId("form") as HTMLFormElement).get("volume")).toBe("65");
  await act(async () => (screen.getByTestId("form") as HTMLFormElement).reset());
  expect(slider).toHaveValue("25");
});

it("supports controlled values and excludes disabled controls from submission", () => {
  const { rerender } = render(<form data-testid="form"><Slider label="Volume" name="volume" value={40} /></form>);
  fireEvent.change(screen.getByRole("slider"), { target: { value: "80" } });
  expect(screen.getByRole("slider")).toHaveValue("40");
  rerender(<form data-testid="form"><Slider label="Volume" name="volume" value={40} disabled /></form>);
  expect(new FormData(screen.getByTestId("form") as HTMLFormElement).has("volume")).toBe(false);
});
