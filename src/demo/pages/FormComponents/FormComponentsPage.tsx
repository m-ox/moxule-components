import { ColorPickerExample } from "../../components/examples/ColorPickerExample";
import { Section } from "../../../index";
import { ButtonExample } from "../../components/examples/ButtonExample";
import { DropdownExample } from "../../components/examples/DropdownExample";
import { RadioExample } from "../../components/examples/RadioExample";
import { CheckboxExample } from "../../components/examples/CheckboxExample";
import { ToggleExample } from "../../components/examples/ToggleExample";

export function FormComponentsPage() {
  return <Section id="general-components" title="Form Components" description="Compact controls for choices, settings, and actions." headingLevel="h1" headingProps={{ className: "mx-demo-title" }} className="mx-demo-stack">
    <div className="mx-demo-controls-grid"><ButtonExample /><DropdownExample /><RadioExample /><CheckboxExample /><ToggleExample /><ColorPickerExample /></div>
  </Section>;
}
