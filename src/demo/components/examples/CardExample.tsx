import { useState } from "react";
import { Button, Card, Header, Text } from "../../../index";

const borders = [[], ["#7553ad"], ["#7553ad", "#c77e98", "#479c85"]] as const;
const labels = ["No border", "One color", "Multiple colors"];

export function CardExample() {
  const [selected, setSelected] = useState(2);
  return <Card className="mx-demo-card" aria-labelledby="card-demo-title">
    <Header id="card-demo-title" variant="h2" className="mx-demo-control-title">Card borders</Header>
    <Text variant="sm">Optional colors can reflect categories or tags, blending between opposite corners.</Text>
    <div className="mx-demo-actions">{labels.map((label, index) =>
      <Button key={label} size="sm" variant={selected === index ? "primary" : "secondary"}
        aria-pressed={selected === index} onClick={() => setSelected(index)}>{label}</Button>
    )}</div>
    <Card borderColors={borders[selected]}><Text variant="sm">The border changes without resizing this card.</Text></Card>
  </Card>;
}
