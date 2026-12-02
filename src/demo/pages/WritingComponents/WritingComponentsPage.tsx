import { Link as RouterLink } from "react-router-dom";
import { Card, Link, Section } from "../../../index";
import { MarkdownEditorExample } from "./sections/MarkdownEditorExample";
import { TitleInputExample } from "./sections/TitleInputExample";
import { WritingFieldsExample } from "./sections/WritingFieldsExample";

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
        <TitleInputExample />
        <WritingFieldsExample />
        <MarkdownEditorExample />
      </Card>
      <Link asChild><RouterLink to="/">Back to Dashboard</RouterLink></Link>
    </Section>
  );
}
