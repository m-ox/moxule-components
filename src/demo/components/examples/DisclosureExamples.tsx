import { useState } from "react";
import { ChevronDown } from "../../../components/icons/ChevronDown";
import { Accordion, Button, Card, DropdownMenu, Header, Popover, Text } from "../../../index";

export function PopoverExample() {
  return <Card className="mx-demo-card" aria-labelledby="popover-demo-title">
    <Header id="popover-demo-title" variant="h2" className="mx-demo-control-title">Popover</Header>
    <Text variant="sm">A little extra context, right where you need it.</Text>
    <Popover label="A little extra context" trigger={<Button>Show details</Button>}>
      <Text>Use a popover for tips, quick details, or a small set of controls. Click away or press Escape to close.</Text>
    </Popover>
  </Card>;
}

export function AccordionExample() {
  return <Card className="mx-demo-card" aria-labelledby="accordion-demo-title">
    <Header id="accordion-demo-title" variant="h2" className="mx-demo-control-title">Accordion</Header>
    <Text variant="sm">Keep the details tucked away until they’re needed.</Text>
    <Accordion headingLevel="h3" items={[
      { id: "theme", title: "Does it follow my theme?", content: <Text variant="sm">Yes! Colors and text size follow your preferences.</Text> },
      { id: "keyboard", title: "Can I use my keyboard?", content: <Text variant="sm">Use Tab or arrow keys to move, then Enter or Space to expand.</Text> }
    ]} />
    <Accordion headingLevel="h3" renderHeader={header => <div className="mx-demo-accordion-toolbar"><Text variant="sm">10 items</Text>{header}</div>}
      items={[{id:"filters",title:"Filters",content:<Text variant="sm">A custom header keeps the trigger beside related controls.</Text>}]}/>
  </Card>;
}

export function DropdownMenuExample() {
  const [selected, setSelected] = useState("No action yet.");
  return <Card className="mx-demo-card" aria-labelledby="dropdown-menu-demo-title">
    <Header id="dropdown-menu-demo-title" variant="h2" className="mx-demo-control-title">Dropdown menu</Header>
    <Text variant="sm">A compact home for related actions.</Text>
    <DropdownMenu label="Example actions" trigger={<Button icon={<ChevronDown />} iconPosition="end">Actions</Button>} items={[
      { id: "save", label: "Save a copy" }, { id: "share", label: "Share" }, { id: "archive", label: "Archive", disabled: true }
    ]} onSelect={(id) => setSelected(id === "save" ? "A copy was saved (example)." : "Ready to share (example).")} />
    <Text variant="sm" role="status">{selected}</Text>
  </Card>;
}
