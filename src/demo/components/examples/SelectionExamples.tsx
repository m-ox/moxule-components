import { Card, Combobox, Header, Slider } from "../../../index";

const options = [
  { value: "design", label: "Design" }, { value: "development", label: "Development" },
  { value: "writing", label: "Writing" }, { value: "research", label: "Research" },
  { value: "unavailable", label: "Unavailable option", disabled: true }
];

export function ComboboxExample() {
  return <Card className="mx-demo-card" aria-labelledby="combobox-title">
    <Header id="combobox-title" variant="h2" className="mx-demo-control-title">Searchable selection</Header>
    <Combobox label="Primary interest" options={options} description="Type to filter, then choose with the keyboard or pointer." />
  </Card>;
}

export function MultiSelectExample() {
  return <Card className="mx-demo-card" aria-labelledby="multi-select-title">
    <Header id="multi-select-title" variant="h2" className="mx-demo-control-title">Multi-select</Header>
    <Combobox label="Interests" multiple options={options} defaultValue={["design"]} description="Select several interests; remove a chip to clear a selection." />
  </Card>;
}

export function SliderExample() {
  return <Card className="mx-demo-card" aria-labelledby="slider-title">
    <Header id="slider-title" variant="h2" className="mx-demo-control-title">Slider</Header>
    <Slider label="Volume" defaultValue={40} min={0} max={100} step={5} formatValue={(value) => `${value}%`} />
  </Card>;
}
