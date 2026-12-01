import { useState } from "react";
import { Button, Card, Header, Text } from "../../../../index";

export function ButtonExample() {
  const [presses, setPresses] = useState(0);
  return (
    <Card className="mx-demo-card">
      <Header variant="h3" className="mx-demo-control-title">Button</Header>
      <div className="mx-demo-actions">
        <Button icon={<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>} onClick={() => setPresses((count) => count + 1)}>Try button</Button>
        <Button variant="secondary" disabled>Disabled</Button>
      </div>
      <Text role="status" variant="sm" className="mx-demo-button-status">
        {presses === 0 ? "Ready to try." : `Button pressed ${presses} ${presses === 1 ? "time" : "times"}.`}
      </Text>
    </Card>
  );
}
