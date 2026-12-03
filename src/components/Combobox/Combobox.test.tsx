import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { Combobox } from "./Combobox";

const options = [{ value: "a", label: "Apple" }, { value: "b", label: "Banana", disabled: true }, { value: "c", label: "Cherry" }];

it.each([false, true])("toggles the list from the caret while preserving focus and selections (multiple=%s)", (multiple) => {
  const submit = vi.fn((event) => event.preventDefault());
  render(<form onSubmit={submit}>{multiple
    ? <Combobox label="Fruit" options={options} multiple defaultValue={["a"]} />
    : <Combobox label="Fruit" options={options} defaultValue="a" />}</form>);
  const input = screen.getByRole("combobox");
  const toggle = screen.getByRole("button", { name: "Show Fruit options" });
  expect(toggle).toHaveAttribute("tabindex", "-1");
  fireEvent.click(toggle);
  expect(input).toHaveFocus();
  expect(input).toHaveAttribute("aria-expanded", "true");
  expect(toggle).toHaveAttribute("aria-controls", screen.getByRole("listbox").id);
  expect(screen.getAllByRole("option")).toHaveLength(3);
  fireEvent.click(screen.getByRole("button", { name: "Hide Fruit options" }));
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  expect(input).toHaveFocus();
  if (multiple) expect(screen.getByRole("button", { name: "Remove Apple" })).toBeInTheDocument();
  else expect(input).toHaveValue("Apple");
  expect(submit).not.toHaveBeenCalled();
  fireEvent.change(input, { target: { value: "che" } });
  expect(screen.getAllByRole("option")).toHaveLength(1);
  fireEvent.click(toggle);
  fireEvent.click(toggle);
  expect(screen.getAllByRole("option")).toHaveLength(3);
});

it("keeps the caret inactive inside a disabled fieldset", () => {
  render(<fieldset disabled><Combobox label="Fruit" options={options} /></fieldset>);
  const toggle = screen.getByRole("button", { name: "Show Fruit options" });
  expect(toggle).toBeDisabled();
  fireEvent.click(toggle);
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
});

it("filters options and keeps keyboard focus in the input while navigating and selecting", () => {
  const onChange = vi.fn();
  render(<form data-testid="form"><Combobox label="Fruit" name="fruit" options={options} onChange={onChange} /></form>);
  const input = screen.getByRole("combobox", { name: "Fruit" });
  act(() => input.focus());
  fireEvent.keyDown(input, { key: "ArrowDown" });
  expect(input).toHaveFocus();
  expect(document.getElementById(input.getAttribute("aria-activedescendant")!)).toHaveTextContent("Apple");
  fireEvent.keyDown(input, { key: "ArrowDown" });
  expect(document.getElementById(input.getAttribute("aria-activedescendant")!)).toHaveTextContent("Cherry");
  fireEvent.keyDown(input, { key: "Enter" });
  expect(onChange).toHaveBeenCalledWith("c");
  expect(input).toHaveValue("Cherry");
  expect(new FormData(screen.getByTestId("form") as HTMLFormElement).get("fruit")).toBe("c");
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  fireEvent.change(input, { target: { value: "app" } });
  expect(screen.getAllByRole("option")).toHaveLength(1);
  expect(screen.getByRole("option")).toHaveTextContent("Apple");
  fireEvent.keyDown(input, { key: "Escape" });
  expect(input).toHaveValue("Cherry");
});

it("submits multiple values, removes chips, and validates committed selections rather than search text", () => {
  render(<form data-testid="form"><Combobox label="Fruit" name="fruit" options={options} multiple required /></form>);
  const input = screen.getByRole("combobox");
  fireEvent.change(input, { target: { value: "app" } });
  expect((screen.getByTestId("form") as HTMLFormElement).checkValidity()).toBe(false);
  fireEvent.keyDown(input, { key: "Enter" });
  expect(screen.getByRole("button", { name: "Remove Apple" })).toBeInTheDocument();
  expect((screen.getByTestId("form") as HTMLFormElement).checkValidity()).toBe(true);
  fireEvent.click(screen.getByRole("option", { name: "Cherry" }));
  const data = () => new FormData(screen.getByTestId("form") as HTMLFormElement);
  expect(data().getAll("fruit")).toEqual(["a", "c"]);
  fireEvent.click(screen.getByRole("button", { name: "Remove Apple" }));
  expect(data().getAll("fruit")).toEqual(["c"]);
  fireEvent.keyDown(input, { key: "Backspace" });
  expect(data().getAll("fruit")).toEqual([]);
  expect((screen.getByTestId("form") as HTMLFormElement).checkValidity()).toBe(false);
});

it("preserves controlled values and restores uncontrolled defaults with external form reset", async () => {
  const onChange = vi.fn();
  const { rerender } = render(<Combobox label="Controlled" options={options} value="a" onChange={onChange} />);
  const input = screen.getByRole("combobox");
  fireEvent.keyDown(input, { key: "ArrowUp" }); fireEvent.keyDown(input, { key: "Enter" });
  expect(onChange).toHaveBeenCalledWith("c");
  expect(input).toHaveValue("Apple");
  rerender(<><form id="fruits" data-testid="form" /><Combobox label="Uncontrolled" options={options} defaultValue="a" form="fruits" name="fruit" /></>);
  const uncontrolled = screen.getByRole("combobox");
  fireEvent.change(uncontrolled, { target: { value: "che" } }); fireEvent.keyDown(uncontrolled, { key: "Enter" });
  await act(async () => (screen.getByTestId("form") as HTMLFormElement).reset());
  expect(uncontrolled).toHaveValue("Apple");
  expect(new FormData(screen.getByTestId("form") as HTMLFormElement).get("fruit")).toBe("a");
});

it("dismisses outside and cleans up a pending exit on unmount", () => {
  vi.useFakeTimers();
  try {
    const { container, unmount } = render(<><Combobox label="Fruit" options={options} /><button>Outside</button></>);
    fireEvent.click(screen.getByRole("combobox"));
    expect(within(screen.getByRole("listbox")).getAllByRole("option")).toHaveLength(3);
    act(() => screen.getByRole("button", { name: "Outside" }).focus());
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(container.querySelector('[role="listbox"]')).toHaveAttribute("inert");
    unmount(); act(() => vi.runAllTimers());
  } finally { vi.useRealTimers(); }
});

it.each([{ disabled: true }, { readOnly: true }])("prevents editing unavailable controls: %j", (state) => {
  render(<Combobox label="Fruit" options={options} defaultValue="a" {...state} />);
  const input = screen.getByRole("combobox");
  fireEvent.keyDown(input, { key: "ArrowDown" }); fireEvent.click(input);
  const toggle = screen.getByRole("button", { name: "Show Fruit options" });
  expect(toggle).toBeDisabled();
  fireEvent.click(toggle);
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  expect(input).toHaveValue("Apple");
});
