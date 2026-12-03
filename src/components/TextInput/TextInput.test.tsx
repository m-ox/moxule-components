import { createRef, useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { TextInput } from "./TextInput";

it("associates its label, hints, errors, and input ref", () => {
  const ref = createRef<HTMLInputElement>();
  render(<TextInput ref={ref} label="Title" description="Keep it short." error="Title is required." />);
  const input = screen.getByRole("textbox", { name: "Title" });
  expect(input).toHaveAccessibleDescription("Keep it short. Title is required.");
  expect(input).toHaveAttribute("aria-invalid", "true");
  expect(ref.current).toBe(input);
});

it("designates a search field with its icon, keyboard hint, and shared clear action", () => {
  const onChange = vi.fn();
  render(<form data-testid="form"><TextInput label="Search" search clearable defaultValue="Story" name="query" onChange={onChange} /></form>);
  const input = screen.getByRole("searchbox", { name: "Search" });
  expect(input).toHaveAttribute("type", "search");
  expect(input).toHaveAttribute("enterkeyhint", "search");
  expect(input).not.toHaveAttribute("search");
  expect(input.closest(".mx-text-input-shell")!.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  expect(new FormData(screen.getByTestId("form") as HTMLFormElement).get("query")).toBe("Story");
  fireEvent.click(screen.getByRole("button", { name: "Clear Search" }));
  expect(input).toHaveValue("");
  expect(input).toHaveFocus();
  expect(onChange).toHaveBeenCalledOnce();
  expect(screen.queryByRole("button", { name: "Clear Search" })).not.toBeInTheDocument();
});

it("adds the icon for a native search type and preserves explicit prefix and keyboard-hint overrides", () => {
  const { rerender } = render(<TextInput label="Search" type="search" />);
  const input = screen.getByRole("searchbox");
  expect(input.closest(".mx-text-input-shell")!.querySelector("svg")).toBeInTheDocument();
  rerender(<TextInput label="Search" search prefix={<span>Custom prefix</span>} enterKeyHint="go" />);
  expect(screen.getByText("Custom prefix")).toBeInTheDocument();
  expect(input.closest(".mx-text-input-shell")!.querySelector("svg")).toBeNull();
  expect(input).toHaveAttribute("enterkeyhint", "go");
});

it("supports native editing, forms, and reset", async () => {
  render(<form data-testid="form"><TextInput label="Title" name="title" defaultValue="Story" /></form>);
  const input = screen.getByRole("textbox");
  fireEvent.change(input, { target: { value: "New title" } });
  const form = screen.getByTestId("form") as HTMLFormElement;
  expect(new FormData(form).get("title")).toBe("New title");
  await act(async () => form.reset());
  expect(input).toHaveValue("Story");
});

it("reveals a password without changing its value or submitting the form", () => {
  const submit = vi.fn();
  render(<form onSubmit={submit} data-testid="form"><TextInput label="Password" type="password" name="password" defaultValue="a secret" passwordToggle /></form>);
  const input = screen.getByLabelText("Password");
  expect(input).toHaveAttribute("type", "password");
  const action = screen.getByRole("button", { name: "Show password" });
  const shell = input.closest(".mx-text-input-shell")!;
  act(() => input.focus());
  expect(shell).toHaveStyle("outline: 2px solid var(--mx-color-text, #1d3558)");
  act(() => action.focus());
  expect(action).toHaveFocus();
  expect(action).toHaveStyle("outline: 2px solid currentColor");
  expect(shell).toHaveStyle("outline: none");
  fireEvent.click(action);
  expect(input).toHaveAttribute("type", "text");
  expect(input).toHaveValue("a secret");
  expect(screen.getByRole("button", { name: "Hide password" })).toHaveAttribute("aria-pressed", "true");
  expect(submit).not.toHaveBeenCalled();
  expect(new FormData(screen.getByTestId("form") as HTMLFormElement).get("password")).toBe("a secret");
});

it("formats currency on blur and submits the rounded numeric value", () => {
  const onValueChange = vi.fn();
  render(<form data-testid="form"><TextInput label="Amount" name="amount" dataType="currency" defaultValue={1234.5} onValueChange={onValueChange} /></form>);
  const input = screen.getByRole("textbox", { name: "Amount" });
  expect(input).toHaveValue("$1,234.50");
  fireEvent.focus(input);
  expect(input).toHaveValue("1234.5");
  fireEvent.change(input, { target: { value: "2345.675" } });
  expect(onValueChange).toHaveBeenLastCalledWith(2345.675);
  fireEvent.blur(input);
  expect(input).toHaveValue("$2,345.68");
  expect(new FormData(screen.getByTestId("form") as HTMLFormElement).get("amount")).toBe("2345.68");
});

it("preserves controlled decimal drafts, supports locale-specific pastes, and clears values", () => {
  function Example() {
    const [value, setValue] = useState<number | null>(1234.5);
    return <form data-testid="form"><TextInput label="Cost" name="cost" dataType="currency" locale="de-DE" currency="EUR" value={value} onValueChange={setValue} clearable /></form>;
  }
  render(<Example />);
  const input = screen.getByRole("textbox", { name: "Cost" });
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: "12," } });
  expect(input).toHaveValue("12,");
  fireEvent.change(input, { target: { value: "2.345,67 €" } });
  fireEvent.blur(input);
  expect(input).toHaveValue("2.345,67 €");
  expect(new FormData(screen.getByTestId("form") as HTMLFormElement).get("cost")).toBe("2345.67");
  fireEvent.click(screen.getByRole("button", { name: "Clear Cost" }));
  expect(input).toHaveValue("");
  expect(new FormData(screen.getByTestId("form") as HTMLFormElement).get("cost")).toBe("");
});

it("rejects invalid numeric drafts and constraints without silently submitting an old value", () => {
  render(<form data-testid="form"><TextInput label="Count" name="count" dataType="integer" defaultValue={2} min={0} max={10} step={2} /></form>);
  const input = screen.getByRole("textbox", { name: "Count" });
  fireEvent.focus(input); fireEvent.change(input, { target: { value: "1.5" } }); fireEvent.blur(input);
  expect(input).toHaveValue("1.5");
  expect(input).toHaveAttribute("aria-invalid", "true");
  expect((screen.getByTestId("form") as HTMLFormElement).checkValidity()).toBe(false);
  expect(new FormData(screen.getByTestId("form") as HTMLFormElement).get("count")).toBe("");
  fireEvent.change(input, { target: { value: "3" } });
  expect(screen.getByRole("alert")).toHaveTextContent("increments of 2");
  fireEvent.change(input, { target: { value: "12" } });
  expect(screen.getByRole("alert")).toHaveTextContent("at most 10");
});

it("steps values using buttons and arrow keys and honors bounds and external reset", async () => {
  render(<><form id="quantity-form" data-testid="form" /><TextInput label="Quantity" form="quantity-form" name="quantity" dataType="integer" stepper defaultValue={1} min={0} max={2} step={1} /></>);
  const input = screen.getByRole("spinbutton", { name: "Quantity" });
  fireEvent.click(screen.getByRole("button", { name: "Increase value" }));
  expect(input).toHaveValue("2");
  expect(screen.getByRole("button", { name: "Increase value" })).toBeDisabled();
  fireEvent.keyDown(input, { key: "ArrowDown" });
  expect(input).toHaveValue("1");
  fireEvent.keyDown(input, { key: "ArrowDown" });
  expect(new FormData(screen.getByTestId("form") as HTMLFormElement).get("quantity")).toBe("0");
  await act(async () => (screen.getByTestId("form") as HTMLFormElement).reset());
  expect(input).toHaveValue("1");
});
