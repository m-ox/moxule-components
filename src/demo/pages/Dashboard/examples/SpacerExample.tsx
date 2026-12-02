import { Button, Card, Header, Spacer, Text } from "../../../../index";

export function SpacerExample() {
  return <Card freestyle className="mx-demo-card" aria-labelledby="spacer-demo-title">
    <Header id="spacer-demo-title" variant="h3" className="mx-demo-control-title">Spacer</Header>
    <Text variant="sm">One unit matches the gap between cards. Use fractions or multiples in either direction.</Text>
    <Spacer />
    <Text variant="sm">One unit above, two units below.</Text>
    <Spacer height={2} />
    <div className="mx-demo-spacer-row">
      <Button variant="secondary" size="sm">First</Button>
      <Spacer width={1} />
      <Button variant="secondary" size="sm">Next</Button>
    </div>
  </Card>;
}
