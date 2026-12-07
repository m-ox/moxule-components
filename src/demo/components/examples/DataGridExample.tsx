import { DataGrid, type DataGridColumn } from "../../../index";

const rows = [
  { id: 1, account: "River", notes: 12 },
  { id: 2, account: "Fern", notes: 4 },
  { id: 3, account: "Robin", notes: 23 },
  { id: 4, account: "Clover", notes: 8 },
];

const columns: DataGridColumn<(typeof rows)[number]>[] = [
  { field: "account", headerName: "Account", renderCell: row => row.account, sortValue: row => row.account },
  { field: "notes", headerName: "Notes", align: "end", renderCell: row => row.notes, sortValue: row => row.notes },
];

export function DataGridExample() {
  return <DataGrid label="Example account activity" rows={rows} columns={columns} getRowId={row => row.id} pageSize={3} />;
}
