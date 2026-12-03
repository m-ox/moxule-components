import { createRef } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Form } from "./Form";
import { FormGrid } from "./FormGrid";
import { TextInput } from "../TextInput/TextInput";
import { Button } from "../Button/Button";
import { Dropdown } from "../Dropdown/Dropdown";
import { RadioGroup } from "../RadioGroup/RadioGroup";

it("preserves native submission, refs, and reset in a compact form", async () => {
  const formRef = createRef<HTMLFormElement>();
  const gridRef = createRef<HTMLFieldSetElement>();
  const onSubmit = vi.fn();
  const onReset = vi.fn();
  render(<Form compact aria-label="Profile" ref={formRef} onReset={onReset} onSubmit={(event) => {
    event.preventDefault(); onSubmit(new FormData(event.currentTarget).get("name"));
  }}>
    <FormGrid ref={gridRef} columns={2} legend="Details">
      <TextInput label="Name" name="name" defaultValue="Original" required reserveErrorSpace />
      <TextInput label="Email" type="email" name="email" />
    </FormGrid>
    <Button type="submit">Save</Button>
    <Button type="reset">Reset</Button>
  </Form>);
  expect(formRef.current).toBe(screen.getByRole("form", { name: "Profile" }));
  expect(gridRef.current).toBe(screen.getByRole("group", { name: "Details" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Name" }), { target: { value: "Updated" } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(onSubmit).toHaveBeenCalledWith("Updated");
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Reset" })));
  expect(onReset).toHaveBeenCalledOnce();
  expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Original");
});

it("retains fieldset disabled semantics and associated validation feedback", () => {
  const { rerender } = render(<Form aria-label="Profile"><FormGrid columns={2} legend="Details" disabled>
    <TextInput label="Name" name="name" defaultValue="Example" required />
  </FormGrid></Form>);
  const form = screen.getByRole("form", { name: "Profile" }) as HTMLFormElement;
  expect(screen.getByRole("textbox", { name: "Name" })).toBeDisabled();
  expect(new FormData(form).has("name")).toBe(false);
  rerender(<Form compact aria-label="Profile"><FormGrid columns={2} legend="Details">
    <TextInput label="Name" name="name" required reserveErrorSpace error="Enter your name." />
  </FormGrid></Form>);
  const input = screen.getByRole("textbox", { name: "Name" });
  expect(input).not.toBeDisabled();
  expect(input).toHaveAttribute("aria-invalid", "true");
  expect(input).toHaveAccessibleDescription("Enter your name.");
  expect(screen.getByRole("alert")).toHaveTextContent("Enter your name.");
  fireEvent.change(input, { target: { value: "" } });
  expect(form.checkValidity()).toBe(false);
});

it("reveals compact validation on focus, dismisses with Escape, and never submits from the indicator", () => {
  const onSubmit = vi.fn((event) => event.preventDefault());
  const { container } = render(<Form compact onSubmit={onSubmit}>
    <TextInput label="Name" error="Enter your full name." reserveErrorSpace />
  </Form>);
  const input = screen.getByRole("textbox", { name: "Name" });
  const indicator = screen.getByRole("button", { name: "Validation error for Name" });
  expect(input).toHaveAccessibleDescription("Enter your full name.");
  expect(container.querySelector(".mx-field-feedback")).toBeNull();
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  act(() => indicator.focus());
  expect(indicator).toHaveFocus();
  expect(screen.getByRole("tooltip")).toHaveTextContent("Enter your full name.");
  expect(indicator).toHaveAccessibleDescription("Enter your full name.");
  fireEvent.click(indicator);
  expect(onSubmit).not.toHaveBeenCalled();
  fireEvent.keyDown(indicator, { key: "Escape" });
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  expect(indicator).toHaveFocus();
});

it("preserves typed values and input focus as validation changes, with inline feedback available", () => {
  const fields = (error?: string, errorDisplay?: "inline" | "tooltip") => <Form compact errorDisplay={errorDisplay}>
    <TextInput label="Name" error={error} reserveErrorSpace />
  </Form>;
  const { rerender } = render(fields());
  const input = screen.getByRole("textbox", { name: "Name" });
  fireEvent.change(input, { target: { value: "Sam" } });
  act(() => input.focus());
  rerender(fields("Include a surname."));
  expect(screen.getByRole("textbox", { name: "Name" })).toBe(input);
  expect(input).toHaveValue("Sam");
  expect(input).toHaveFocus();
  expect(input).toHaveAttribute("aria-invalid", "true");
  expect(screen.getByRole("button", { name: "Validation error for Name" })).toBeInTheDocument();
  rerender(fields("Include a surname.", "inline"));
  expect(screen.queryByRole("button", { name: /Validation error/ })).not.toBeInTheDocument();
  expect(screen.getByRole("alert").closest(".mx-visually-hidden")).toBeNull();
  expect(input).toHaveFocus();
  rerender(fields());
  expect(input).not.toHaveAttribute("aria-invalid", "true");
  expect(input).not.toHaveAttribute("aria-describedby");
  expect(input).toHaveValue("Sam");
});

it("shares tooltip validation with selects and native choice groups", () => {
  render(<Form compact>
    <Dropdown label="Plan" value="" onChange={() => undefined} options={[{ value: "", label: "Choose" }]} error="Choose a plan." />
    <RadioGroup legend="Delivery" options={[{ value: "email", label: "Email" }]} error="Choose delivery." />
  </Form>);
  expect(screen.getByRole("combobox", { name: "Plan" })).toHaveAccessibleDescription("Choose a plan.");
  expect(screen.getByRole("group", { name: "Delivery" })).toHaveAccessibleDescription("Choose delivery.");
  act(() => screen.getByRole("button", { name: "Validation error for Delivery" }).focus());
  expect(screen.getByRole("tooltip")).toHaveTextContent("Choose delivery.");
  act(() => screen.getByRole("button", { name: "Validation error for Plan" }).focus());
  expect(screen.getByRole("tooltip")).toHaveTextContent("Choose a plan.");
});

it("reveals validation on hover and clears pending tooltip timers on unmount", () => {
  vi.useFakeTimers();
  try {
    const { unmount } = render(<Form compact><TextInput label="Name" error="Enter a name." /></Form>);
    const tooltip = screen.getByRole("button", { name: "Validation error for Name" }).closest(".mx-tooltip")!;
    fireEvent.mouseEnter(tooltip);
    act(() => vi.advanceTimersByTime(250));
    expect(screen.getByRole("tooltip")).toHaveTextContent("Enter a name.");
    fireEvent.mouseLeave(tooltip);
    act(() => vi.advanceTimersByTime(140));
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    fireEvent.mouseEnter(tooltip);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  } finally { vi.useRealTimers(); }
});
