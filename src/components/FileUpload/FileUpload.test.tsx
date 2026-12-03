import { act, fireEvent, render, screen } from "@testing-library/react";
import { FileUpload } from "./FileUpload";

// jsdom does not implement the browser's DataTransfer constructor. The change
// event supplies an own files property, which this test implementation updates.
class Transfer {
  files: File[] = [];
  items = { add: (file: File) => { this.files.push(file); } };
}

afterEach(() => vi.unstubAllGlobals());

it("validates type, size and count while keeping a removable queue in sync", () => {
  vi.stubGlobal("DataTransfer", Transfer);
  const onFilesChange = vi.fn();
  const onFilesReject = vi.fn();
  render(<FileUpload label="Files" multiple accept=".txt" maxFileSize={10} maxFiles={2} showFileList onFilesChange={onFilesChange} onFilesReject={onFilesReject} />);
  const first = new File(["hello"], "first.txt", { type: "text/plain" });
  const second = new File(["hello"], "second.txt", { type: "text/plain" });
  const tooMany = new File(["hello"], "extra.txt", { type: "text/plain" });
  const wrongType = new File(["x"], "image.png", { type: "image/png" });
  const tooLarge = new File(["a long file beyond the limit"], "large.txt", { type: "text/plain" });
  const input = screen.getByLabelText("Files") as HTMLInputElement;
  fireEvent.change(input, { target: { files: [first, second, tooMany, wrongType, tooLarge] } });
  expect(onFilesChange).toHaveBeenLastCalledWith([first, second]);
  expect(onFilesReject.mock.calls[0][0]).toHaveLength(3);
  expect(Array.from(input.files!)).toEqual([first, second]);
  expect(screen.getByRole("alert")).toHaveTextContent("extra.txt");
  fireEvent.click(screen.getByRole("button", { name: "Remove first.txt" }));
  expect(Array.from(input.files!)).toEqual([second]);
  expect(onFilesChange).toHaveBeenLastCalledWith([second]);
  expect(screen.queryByRole("button", { name: "Remove first.txt" })).not.toBeInTheDocument();
});

it("restores an empty queue on native form reset and exposes upload progress", async () => {
  vi.stubGlobal("DataTransfer", Transfer);
  const onFilesChange = vi.fn();
  render(<form data-testid="form"><FileUpload label="Files" name="files" showFileList progress={50} onFilesChange={onFilesChange} /></form>);
  fireEvent.change(screen.getByLabelText("Files"), { target: { files: [new File(["hello"], "hello.txt")] } });
  expect(screen.getByRole("list", { name: "Selected files" })).toBeInTheDocument();
  expect(screen.getByRole("progressbar")).toHaveAttribute("value", "50");
  await act(async () => (screen.getByTestId("form") as HTMLFormElement).reset());
  expect(screen.queryByRole("list", { name: "Selected files" })).not.toBeInTheDocument();
  expect(onFilesChange).toHaveBeenLastCalledWith([]);
});

it("honors prevented change events and excludes disabled files from form data", () => {
  const onFilesChange = vi.fn();
  render(<form data-testid="form"><FileUpload label="Files" name="files" onChange={(event) => event.preventDefault()} onFilesChange={onFilesChange} disabled /></form>);
  fireEvent.change(screen.getByLabelText("Files"), { target: { files: [new File(["hello"], "hello.txt")] } });
  expect(onFilesChange).not.toHaveBeenCalled();
  expect(new FormData(screen.getByTestId("form") as HTMLFormElement).has("files")).toBe(false);
});
