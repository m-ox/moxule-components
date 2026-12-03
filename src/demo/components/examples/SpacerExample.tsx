import { Button, Card, Header, Spacer, Text } from "../../../index";

export function SpacerExample() {
  return <Card freestyle className="mx-demo-card" aria-labelledby="spacer-demo-title">
    <Header id="spacer-demo-title" variant="h2" className="mx-demo-control-title">Spacer</Header>
    <Text variant="sm">One unit matches the gap between cards. Use fractions or multiples in either direction.</Text>
    <Spacer />
    <Text variant="sm">One unit above, two units below.</Text>
    <Spacer line height={2} />
    <Text variant="sm">Add a line to separate groups, or use it between controls.</Text>
    <Spacer />
    <div className="mx-demo-spacer-row">
      <Button variant="secondary" size="sm">First</Button>
      <Spacer line width={2} height={2} />
      <Button variant="secondary" size="sm">Next</Button>
    </div>
  </Card>;
}
