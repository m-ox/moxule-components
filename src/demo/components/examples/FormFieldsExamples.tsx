import { useState } from "react";
import { Button, Card, FileUpload, Header, Text, TextArea } from "../../../index";

export function TextAreaExample() {
  return <Card className="mx-demo-card" aria-labelledby="text-area-title">
    <Header id="text-area-title" variant="h2" className="mx-demo-control-title">Text area</Header>
    <TextArea label="Summary" name="summaryExample" placeholder="A few words about your story…" description="Room for a longer plain-text response." />
  </Card>;
}

export function FileUploadExample() {
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState<number>();
  return <Card className="mx-demo-card" aria-labelledby="file-upload-title">
    <Header id="file-upload-title" variant="h2" className="mx-demo-control-title">File upload</Header>
    <FileUpload label="Attachments" name="attachments" multiple accept="image/*,.pdf,.txt,.md" onFilesChange={(next) => { setFiles(next); setProgress(undefined); }}
      showFileList maxFiles={3} maxFileSize={5 * 1024 * 1024} progress={progress}
      description="Choose up to three images or documents, 5 MB each. This example keeps files on your device." />
    {files.length ? <Text variant="sm" role="status">Selected: {files.map((file) => file.name).join(", ")}</Text> : null}
    <Button size="sm" variant="secondary" onClick={() => setProgress((value) => value === undefined || value === 100 ? 25 : value + 25)}>Preview upload progress</Button>
  </Card>;
}
