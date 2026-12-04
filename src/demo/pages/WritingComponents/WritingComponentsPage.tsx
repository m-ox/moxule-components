import { Link as RouterLink } from "react-router-dom";
import { Card, Link, Section } from "../../../index";
import { MarkdownEditorExample } from "./sections/MarkdownEditorExample";
import {DrawingExample} from "../../components/examples/DrawingExample";
import { FileUploadExample } from "../../components/examples/FileUploadExample";

export function WritingComponentsPage() {
  return (
    <Section
      id="writing-features"
      title="Writing Components"
      description="A quiet place to put an idea into words."
      headingLevel="h1"
      headingProps={{ className: "mx-demo-title" }}
      className="mx-demo-stack"
    >
      <Card freestyle className="mx-demo-writing-workspace">
        <MarkdownEditorExample />
      </Card>
      <DrawingExample />
      <FileUploadExample />
      <Link asChild><RouterLink to="/">Back to Dashboard</RouterLink></Link>
    </Section>
  );
}
