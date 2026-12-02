import { render, screen } from "@testing-library/react";
import { TextInput } from "../TextInput/TextInput";
import { TextArea } from "../TextArea/TextArea";
import { FileUpload } from "../FileUpload/FileUpload";

it.each([TextInput, TextArea, FileUpload])("links shared errors to fields, preserves hints, and clears resolved errors", (Control) => {
  const { rerender } = render(<><p id="hint">Existing guidance.</p><Control label="Example field" aria-describedby="hint" error="Please correct this value." /></>);
  const field = screen.getByLabelText("Example field");
  expect(field).toHaveAttribute("aria-invalid", "true");
  expect(field).toHaveAccessibleDescription("Please correct this value. Existing guidance.");
  expect(screen.getByRole("alert")).toHaveTextContent("Please correct this value.");
  rerender(<><p id="hint">Existing guidance.</p><Control label="Example field" aria-describedby="hint" /></>);
  expect(field).not.toHaveAttribute("aria-invalid", "true");
  expect(field).toHaveAccessibleDescription("Existing guidance.");
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
