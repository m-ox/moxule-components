import { useState } from "react";
import { Card, Header, Text, TextInput } from "../../../index";

export function TextInputExample() {
  return <Card className="mx-demo-card" aria-labelledby="text-input-title">
    <Header id="text-input-title" variant="h2" className="mx-demo-control-title">Text input</Header>
    <TextInput label="Title" name="titleExample" defaultValue="A little story" placeholder="Give your story a title" clearable />
    <TextInput label="Search" search clearable placeholder="Find something…" />
  </Card>;
}

export function PasswordInputExample() {
  return <Card className="mx-demo-card" aria-labelledby="password-input-title">
    <Header id="password-input-title" variant="h2" className="mx-demo-control-title">Password input</Header>
    <TextInput label="Password" type="password" passwordToggle autoComplete="new-password" description="Show or hide the value without changing it." />
  </Card>;
}

export function NumberInputExample() {
  const [amount, setAmount] = useState<number | null>(1234.5);
  return <Card className="mx-demo-card" aria-labelledby="number-input-title">
    <Header id="number-input-title" variant="h2" className="mx-demo-control-title">Numbers and currency</Header>
    <TextInput label="Amount" dataType="currency" currency="USD" locale="en-US" value={amount} onValueChange={setAmount} clearable min={0}
      description="Edit the number; the currency format returns when you leave the field." />
    <Text variant="sm" role="status">Numeric value: {amount ?? "empty"}</Text>
    <TextInput label="Quantity" dataType="integer" defaultValue={1} min={0} max={20} step={1} stepper suffix="items" />
    <TextInput label="Percentage" dataType="decimal" min={0} max={100} defaultValue={12.5} suffix="%" />
  </Card>;
}
