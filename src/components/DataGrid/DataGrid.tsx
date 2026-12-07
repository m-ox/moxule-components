import { useMemo, useState, type Key, type ReactNode } from "react";
import { Button } from "../Button/Button";
import "./DataGrid.css";

type SortValue = string | number | null | undefined;

export interface DataGridColumn<Row> {
  field: string;
  headerName: string;
  renderCell: (row: Row) => ReactNode;
  sortValue?: (row: Row) => SortValue;
  align?: "start" | "end";
}

export interface DataGridProps<Row> {
  label: string;
  rows: readonly Row[];
  columns: readonly DataGridColumn<Row>[];
  getRowId: (row: Row) => Key;
  pageSize?: number;
  loading?: boolean;
  emptyMessage?: string;
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

function compare(a: SortValue, b: SortValue, direction: number) {
  if (a == null) return b == null ? 0 : 1;
  if (b == null) return -1;
  const order = typeof a === "number" && typeof b === "number"
    ? a - b
    : collator.compare(String(a), String(b));
  return direction * order;
}

export function DataGrid<Row>({
  label, rows, columns, getRowId, pageSize = 10, loading = false, emptyMessage = "No results.",
}: DataGridProps<Row>) {
  const [sorting, setSorting] = useState<{ field: string; direction: "ascending" | "descending" }>();
  const [page, setPage] = useState(0);
  const size = Number.isFinite(pageSize) ? Math.max(1, Math.floor(pageSize)) : 10;
  const sortValue = columns.find(column => column.field === sorting?.field)?.sortValue;
  const sorted = useMemo(() => {
    if (!sortValue || !sorting) return rows;
    const direction = sorting.direction === "ascending" ? 1 : -1;
    return rows.map(row => ({ row, value: sortValue(row) }))
      .sort((a, b) => compare(a.value, b.value, direction))
      .map(item => item.row);
  }, [rows, sorting, sortValue]);
  const lastPage = Math.max(0, Math.ceil(sorted.length / size) - 1);
  const currentPage = Math.min(page, lastPage);
  const start = currentPage * size;
  const end = Math.min(start + size, sorted.length);

  function sortBy(field: string) {
    setSorting(previous => ({
      field,
      direction: previous?.field === field && previous.direction === "ascending" ? "descending" : "ascending",
    }));
    setPage(0);
  }

  return <div className="mx-data-grid" aria-busy={loading}>
    <div className="mx-data-grid-scroll" role="region" aria-label={label} tabIndex={0}>
      <table aria-label={label}>
        <thead><tr>{columns.map(column => {
          const direction = sortValue && sorting?.field === column.field ? sorting.direction : undefined;
          return <th key={column.field} scope="col" aria-sort={direction} data-align={column.align}>
            {column.sortValue
              ? <button type="button" onClick={() => sortBy(column.field)}>
                  {column.headerName}
                  <span aria-hidden="true">{direction === "ascending" ? "↑" : direction === "descending" ? "↓" : "↕"}</span>
                </button>
              : column.headerName}
          </th>;
        })}</tr></thead>
        <tbody>{sorted.slice(start, end).map(row =>
          <tr key={getRowId(row)}>{columns.map(column =>
            <td key={column.field} data-align={column.align}>{column.renderCell(row)}</td>,
          )}</tr>,
        )}</tbody>
      </table>
    </div>
    <div className="mx-data-grid-footer">
      <span role="status">{loading ? "Loading…" : sorted.length ? `${start + 1}–${end} of ${sorted.length}` : emptyMessage}</span>
      {lastPage > 0 && <div className="mx-data-grid-pages" role="group" aria-label="Pagination">
        <Button variant="secondary" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>Previous</Button>
        <Button variant="secondary" disabled={currentPage === lastPage} onClick={() => setPage(currentPage + 1)}>Next</Button>
      </div>}
    </div>
  </div>;
}
