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
  expect(slider.style.getPropertyValue("--mx-slider-fill-end")).toBe("calc(65% + -3px)");
  expect(new FormData(screen.getByTestId("form") as HTMLFormElement).get("volume")).toBe("65");
  await act(async () => (screen.getByTestId("form") as HTMLFormElement).reset());
  expect(slider).toHaveValue("25");
  expect(slider.style.getPropertyValue("--mx-slider-fill-end")).toBe("calc(25% + 5px)");
});

it("positions the fill within custom bounds and updates with controlled values", () => {
  const { rerender } = render(<Slider label="Volume" min={20} max={60} value={40} fillColor="red" trackColor="blue" thumbColor="green" />);
  const slider = screen.getByRole("slider");
  expect(slider.style.getPropertyValue("--mx-slider-fill-end")).toBe("calc(50% + 0px)");
  expect(slider.style.getPropertyValue("--mx-slider-fill-color")).toBe("red");
  expect(slider).not.toHaveAttribute("fillColor");
  rerender(<Slider label="Volume" min={20} max={60} value={100} />);
  expect(slider.style.getPropertyValue("--mx-slider-fill-end")).toBe("calc(100% + -10px)");
  rerender(<Slider label="Volume" min={20} max={20} value={20} />);
  expect(slider.style.getPropertyValue("--mx-slider-fill-end")).toBe("calc(0% + 10px)");
});

it("supports controlled values and excludes disabled controls from submission", () => {
  const { rerender } = render(<form data-testid="form"><Slider label="Volume" name="volume" value={40} /></form>);
  fireEvent.change(screen.getByRole("slider"), { target: { value: "80" } });
  expect(screen.getByRole("slider")).toHaveValue("40");
  rerender(<form data-testid="form"><Slider label="Volume" name="volume" value={40} disabled /></form>);
  expect(new FormData(screen.getByTestId("form") as HTMLFormElement).has("volume")).toBe(false);
});
