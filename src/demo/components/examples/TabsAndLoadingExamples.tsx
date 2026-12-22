import { useState } from "react";
import { Button, Card, Header, LoadingIndicator, SectionNav, Tabs, Text } from "../../../index";

export function TabsExample() {
  return <Card className="mx-demo-card" aria-labelledby="tabs-demo-title">
    <Header id="tabs-demo-title" variant="h2" className="mx-demo-control-title">Tabs</Header>
    <Text variant="sm">Switch between related views.</Text>
    <Tabs label="Example views" items={[
      { id: "overview", label: "Overview", content: <Text variant="sm">Everything you need, in a small space.</Text> },
      { id: "details", label: "Details", content: <Text variant="sm">Use the arrow keys to switch tabs. Your theme follows along.</Text> }
    ]} />
  </Card>;
}

export function SectionNavExample() {
  const [current, setCurrent] = useState("account");
  return <Card className="mx-demo-card" aria-labelledby="section-nav-demo-title">
    <Header id="section-nav-demo-title" variant="h2" className="mx-demo-control-title">Section navigation</Header>
    <Text variant="sm">Links between a page's sections. Phones see three at a time.</Text>
    <SectionNav label="Example sections" current={current} onNavigate={(item, event) => { event.preventDefault(); setCurrent(item.id); }}
      items={["account", "appearance", "security", "billing", "help"].map((id) => ({ id, label: id[0].toUpperCase() + id.slice(1), href: `#${id}` }))} />
  </Card>;
}

export function LoadingIndicatorExample() {
  const [loading, setLoading] = useState(true);
  return <Card className="mx-demo-card" aria-labelledby="loading-demo-title">
    <Header id="loading-demo-title" variant="h2" className="mx-demo-control-title">Loading indicator</Header>
    <Text variant="sm">Three little dots take turns hopping in an arc.</Text>
    <div className="mx-demo-loading-state">
      {loading ? <LoadingIndicator label="Getting things ready…" /> : <Text variant="sm">All ready.</Text>}
    </div>
    <Button variant="secondary" onClick={() => setLoading(!loading)}>{loading ? "Finish loading" : "Show loading"}</Button>
  </Card>;
}
