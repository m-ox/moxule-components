import { act, fireEvent, render, screen } from "@testing-library/react";
import { CompleteFormExample } from "./CompleteFormExample";

function fill(email = "person@example.com") {
  fireEvent.change(screen.getByRole("textbox", { name: "Workspace name" }), { target: { value: "My workspace" } });
  fireEvent.change(screen.getByRole("textbox", { name: "Contact email" }), { target: { value: email } });
  fireEvent.change(screen.getByLabelText(/^Workspace password/), { target: { value: "my-password" } });
  fireEvent.change(screen.getByRole("combobox", { name: "Plan" }), { target: { value: "team" } });
  const region = screen.getByRole("combobox", { name: "Region" });
  fireEvent.keyDown(region, { key: "ArrowDown" }); fireEvent.keyDown(region, { key: "Enter" });
  fireEvent.click(screen.getByRole("checkbox", { name: "I agree to the example terms" }));
}

it("summarizes validation errors, focuses the first invalid field, and links to others", () => {
  render(<CompleteFormExample />);
  fireEvent.submit(screen.getByRole("form", { name: "Example workspace" }));
  expect(screen.getByRole("alert", { name: "Form errors" })).toHaveTextContent("Give your workspace a name.");
  expect(screen.getByRole("textbox", { name: "Workspace name" })).toHaveFocus();
  fireEvent.click(screen.getByRole("link", { name: "Enter a valid email address." }));
  expect(screen.getByRole("textbox", { name: "Contact email" })).toHaveFocus();
});

it("submits typed values once, shows pending state, and resets the entire form", async () => {
  vi.useFakeTimers();
  try {
    render(<CompleteFormExample />);
    fill();
    const form = screen.getByRole("form", { name: "Example workspace" });
    fireEvent.submit(form);
    expect(screen.getByRole("button", { name: "Saving…" })).toBeDisabled();
    expect(screen.getByRole("combobox", { name: "Region" })).toBeDisabled();
    fireEvent.submit(form);
    await act(async () => vi.advanceTimersByTime(400));
    expect(screen.getByRole("status")).toHaveTextContent("Workspace saved.");
    const result = JSON.parse(screen.getByLabelText("Submitted values").textContent!);
    expect(result).toMatchObject({ workspace: "My workspace", budget: "100", region: "americas", plan: "team", updates: "on", volume: "40" });
    expect(result).not.toHaveProperty("password");
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Reset form" })));
    expect(screen.getByRole("textbox", { name: "Workspace name" })).toHaveValue("");
    expect(screen.getByRole("combobox", { name: "Region" })).toHaveValue("");
    expect(screen.getByRole("combobox", { name: "Plan" })).toHaveValue("");
    expect(screen.getByRole("textbox", { name: "Monthly budget" })).toHaveValue("$100.00");
    expect(screen.queryByLabelText("Submitted values")).not.toBeInTheDocument();
  } finally { vi.useRealTimers(); }
});

it("shows server errors after saving and cancels a pending submission on reset or unmount", async () => {
  vi.useFakeTimers();
  try {
    const { unmount } = render(<CompleteFormExample />);
    fill("taken@example.com");
    fireEvent.submit(screen.getByRole("form", { name: "Example workspace" }));
    await act(async () => vi.advanceTimersByTime(400));
    expect(screen.getByRole("alert", { name: "Form errors" })).toHaveTextContent("already registered");
    expect(screen.getByRole("textbox", { name: "Contact email" })).toHaveFocus();
    fireEvent.change(screen.getByRole("textbox", { name: "Contact email" }), { target: { value: "person@example.com" } });
    fireEvent.submit(screen.getByRole("form", { name: "Example workspace" }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Reset form" })));
    await act(async () => vi.runAllTimers());
    expect(screen.queryByLabelText("Submitted values")).not.toBeInTheDocument();
    fill(); fireEvent.submit(screen.getByRole("form", { name: "Example workspace" }));
    unmount(); await act(async () => vi.runAllTimers());
  } finally { vi.useRealTimers(); }
});
