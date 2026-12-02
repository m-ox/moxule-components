import { useState } from "react";
import { Button, Card, Header, LoadingIndicator, Spacer, Tabs, Text } from "../../../../index";

export function TabsExample() {
  return <Card className="mx-demo-card" aria-labelledby="tabs-demo-title">
    <Header id="tabs-demo-title" variant="h3" className="mx-demo-control-title">Tabs</Header>
    <Text variant="sm">Switch between related views.</Text>
    <Tabs label="Example views" className="mx-demo-spaced" items={[
      { id: "overview", label: "Overview", content: <Text variant="sm">Everything you need, in a small space.</Text> },
      { id: "details", label: "Details", content: <Text variant="sm">Use the arrow keys to switch tabs. Your theme follows along.</Text> }
    ]} />
  </Card>;
}

export function LoadingIndicatorExample() {
  const [loading, setLoading] = useState(true);
  return <Card className="mx-demo-card" aria-labelledby="loading-demo-title">
    <Header id="loading-demo-title" variant="h3" className="mx-demo-control-title">Loading indicator</Header>
    <Text variant="sm">Three little dots take turns hopping in an arc.</Text>
    <Spacer />
    <div className="mx-demo-loading-state">
      {loading ? <LoadingIndicator label="Getting things ready…" /> : <Text variant="sm">All ready.</Text>}
    </div>
    <Spacer />
    <Button variant="secondary" onClick={() => setLoading(!loading)}>{loading ? "Finish loading" : "Show loading"}</Button>
  </Card>;
}
