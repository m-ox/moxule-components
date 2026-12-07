import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { DataGrid } from "./DataGrid";

it("sorts the full data set before paging and announces the sort direction", () => {
  const rows = [{ id: 1, count: 20 }, { id: 2, count: 3 }, { id: 3, count: 11 }];
  render(<DataGrid label="Activity" rows={rows} getRowId={row => row.id} pageSize={1}
    columns={[{ field: "count", headerName: "Notes", renderCell: row => row.count, sortValue: row => row.count }]} />);

  const table = within(screen.getByRole("table", { name: "Activity" }));
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(table.getByRole("cell")).toHaveTextContent("3");

  const sort = table.getByRole("button", { name: "Notes" });
  fireEvent.click(sort);
  expect(table.getByRole("columnheader")).toHaveAttribute("aria-sort", "ascending");
  expect(screen.getByRole("status")).toHaveTextContent("1–1 of 3");
  expect(table.getByRole("cell")).toHaveTextContent("3");

  fireEvent.click(sort);
  expect(table.getByRole("columnheader")).toHaveAttribute("aria-sort", "descending");
  expect(table.getByRole("cell")).toHaveTextContent("20");
});
