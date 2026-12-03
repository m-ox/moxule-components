import { Card, Header, TextArea } from "../../../index";

export function TextAreaExample() {
  return <Card className="mx-demo-card" aria-labelledby="text-area-title">
    <Header id="text-area-title" variant="h2" className="mx-demo-control-title">Text area</Header>
    <TextArea label="Summary" name="summaryExample" placeholder="A few words about your story…" description="Room for a longer plain-text response." />
  </Card>;
}
