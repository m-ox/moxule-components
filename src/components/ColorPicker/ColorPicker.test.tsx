import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { ColorPicker } from "./ColorPicker";

it("synchronizes the native picker and hex field while preserving incomplete drafts", () => {
  render(<ColorPicker label="Accent" defaultValue="#abc" />);
  const hex = screen.getByRole("textbox", { name: "Accent" });
  const picker = screen.getByLabelText("Accent picker");
  expect(picker).toHaveValue("#aabbcc");
  fireEvent.change(picker, { target: { value: "#5f4a89" } });
  expect(hex).toHaveValue("#5f4a89");
  fireEvent.change(hex, { target: { value: "#5f4" } });
  expect(picker).toHaveValue("#55ff44");
  fireEvent.change(hex, { target: { value: "#5f4a" } });
  expect(hex).toHaveValue("#5f4a");
  expect(picker).toHaveValue("#55ff44");
});

it("supports controlled updates, field validation associations, native form values and a forwarded ref", () => {
  const onChange = vi.fn();
  const ref = createRef<HTMLInputElement>();
  const { rerender, container } = render(<form><ColorPicker ref={ref} label="Accent" name="accent" value="#ffffff" onChange={onChange} error="Check this color." /></form>);
  const hex = screen.getByRole("textbox");
  expect(ref.current).toBe(hex);
  expect(hex).toHaveAccessibleDescription("Check this color.");
  expect(hex).toHaveAttribute("aria-invalid", "true");
  fireEvent.change(screen.getByLabelText("Accent picker"), { target: { value: "#123456" } });
  expect(onChange).toHaveBeenCalledWith("#123456");
  expect(hex).toHaveValue("#ffffff");
  expect(new FormData(container.querySelector("form")!).getAll("accent")).toEqual(["#ffffff"]);
  rerender(<ColorPicker label="Accent" value="#123456" />);
  expect(screen.getByRole("textbox")).toHaveValue("#123456");
});

it.each([{ disabled: true }, { readOnly: true }])("prevents color selection when unavailable: %j", (props) => {
  render(<ColorPicker label="Accent" {...props} />);
  expect(screen.getByLabelText("Accent picker")).toBeDisabled();
  if (props.disabled) expect(screen.getByRole("textbox")).toBeDisabled();
  else expect(screen.getByRole("textbox")).toHaveAttribute("readonly");
});

it("supports a compact swatch-only control with a native form value and ref", () => {
  const ref = createRef<HTMLInputElement>();
  const onChange = vi.fn();
  const { container } = render(<form><ColorPicker ref={ref} label="Accent" showHexInput={false} description="Pick an accent." error="Check this color." defaultValue="#abc" name="accent" onChange={onChange} /></form>);
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  const picker = screen.getByLabelText("Accent picker");
  expect(ref.current).toBe(picker);
  expect(picker).toHaveAccessibleDescription("Pick an accent. Check this color.");
  expect(picker).toHaveAttribute("aria-invalid", "true");
  fireEvent.change(picker, { target: { value: "#123456" } });
  expect(onChange).toHaveBeenCalledWith("#123456");
  expect(new FormData(container.querySelector("form")!).getAll("accent")).toEqual(["#123456"]);
});

it('distinguishes live native color input from confirmation',()=>{
 const change=vi.fn(),commit=vi.fn();
 render(<ColorPicker label="Ink" onChange={change} onCommit={commit}/>);
 const picker=screen.getByLabelText('Ink picker');
 fireEvent.input(picker,{target:{value:'#123456'}});
 expect(change).toHaveBeenCalledWith('#123456');expect(commit).not.toHaveBeenCalled();
 fireEvent.change(picker,{target:{value:'#654321'}});expect(commit).toHaveBeenCalledWith('#654321');
});
