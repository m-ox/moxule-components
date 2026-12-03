import { act, fireEvent, render, screen } from "@testing-library/react";
import { Checklist } from "./Checklist";

const items = [{ id: "eggs", label: "Eggs" }, { id: "coffee", label: "Coffee" }, { id: "locked", label: "Locked", disabled: true }];
it("updates native checkboxes, completion progress, form values and reset", async () => {
  const onChange = vi.fn();
  render(<form aria-label="Shopping"><Checklist legend="Groceries" name="done" items={items} defaultValue={["eggs"]} onChange={onChange} /></form>);
  const form = screen.getByRole("form") as HTMLFormElement;
  expect(screen.getByRole("group", { name: "Groceries" })).toBeInTheDocument();
  expect(screen.getByRole("checkbox", { name: "Locked" })).toBeDisabled();
  fireEvent.click(screen.getByRole("checkbox", { name: "Coffee" }));
  expect(onChange).toHaveBeenLastCalledWith(["eggs", "coffee"]);
  expect(screen.getByRole("progressbar")).toHaveAttribute("value", "2");
  expect(new FormData(form).getAll("done")).toEqual(["eggs", "coffee"]);
  await act(async () => form.reset());
  expect(screen.getByRole("checkbox", { name: "Coffee" })).not.toBeChecked();
  expect(screen.getByText("1/3 complete")).toBeInTheDocument();
});
it("supports controlled values, changing items and disabling the whole list", () => {
  const onChange = vi.fn();
  const { rerender } = render(<Checklist legend="Groceries" items={items} value={[]} onChange={onChange} />);
  fireEvent.click(screen.getByRole("checkbox", { name: "Eggs" }));
  expect(onChange).toHaveBeenCalledWith(["eggs"]);
  expect(screen.getByRole("checkbox", { name: "Eggs" })).not.toBeChecked();
  rerender(<Checklist legend="Groceries" items={items.slice(0, 1)} value={["eggs", "coffee"]} disabled />);
  expect(screen.getByRole("checkbox")).toBeChecked();
  expect(screen.getByRole("checkbox")).toBeDisabled();
  expect(screen.getByText("1/1 complete")).toBeInTheDocument();
  rerender(<Checklist legend="Empty" items={[]} showProgress={false} />);
  expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
});
it("respects external and cancelled form resets", async () => {
  const onReset = vi.fn((event) => event.preventDefault());
  const { rerender } = render(<><form id="tasks" aria-label="Tasks" onReset={onReset} /><Checklist form="tasks" legend="Groceries" items={items} /></>);
  fireEvent.click(screen.getByRole("checkbox", { name: "Eggs" }));
  const form = screen.getByRole("form") as HTMLFormElement;
  await act(async () => form.reset());
  expect(screen.getByRole("checkbox", { name: "Eggs" })).toBeChecked();
  rerender(<><form id="tasks" aria-label="Tasks" /><Checklist form="tasks" legend="Groceries" items={items} /></>);
  await act(async () => form.reset());
  expect(screen.getByRole("checkbox", { name: "Eggs" })).not.toBeChecked();
});
