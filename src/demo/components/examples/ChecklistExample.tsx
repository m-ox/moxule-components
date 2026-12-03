import { Card, Checklist, Header } from "../../../index";

export function ChecklistExample() {
  return <Card className="mx-demo-card" aria-labelledby="checklist-example-title">
    <Header id="checklist-example-title" variant="h2" className="mx-demo-control-title">Checklist</Header>
    <Checklist legend="Shopping list" items={[
      { id: "eggs", label: "Eggs" }, { id: "oat-milk", label: "Oat milk" },
      { id: "bread", label: "Sourdough" }, { id: "coffee", label: "Coffee" }
    ]} defaultValue={["eggs"]} />
  </Card>;
}
