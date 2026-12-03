import { ColorPickerExample } from "../../components/examples/ColorPickerExample";
import { Section } from "../../../index";
import { ButtonExample } from "../../components/examples/ButtonExample";
import { DropdownExample } from "../../components/examples/DropdownExample";
import { RadioExample } from "../../components/examples/RadioExample";
import { CheckboxExample } from "../../components/examples/CheckboxExample";
import { ToggleExample } from "../../components/examples/ToggleExample";
import { NumberInputExample, PasswordInputExample, TextInputExample } from "../../components/examples/TextInputExamples";
import { FileUploadExample, TextAreaExample } from "../../components/examples/FormFieldsExamples";
import { ComboboxExample, MultiSelectExample, SliderExample } from "../../components/examples/SelectionExamples";
import { CompleteFormExample } from "../../components/examples/CompleteFormExample";
import { ChecklistExample } from "../../components/examples/ChecklistExample";

export function FormComponentsPage() {
  return <Section id="general-components" title="Form Components" description="Inputs, choices, uploads, and complete forms with shared feedback." headingLevel="h1" headingProps={{ className: "mx-demo-title" }} className="mx-demo-stack">
    <div className="mx-demo-controls-grid"><TextInputExample /><PasswordInputExample /><NumberInputExample /><TextAreaExample /><FileUploadExample /><ComboboxExample /><MultiSelectExample /><SliderExample /><ButtonExample /><DropdownExample /><RadioExample /><CheckboxExample /><ToggleExample /><ColorPickerExample /></div>
    <CompleteFormExample />
    <ChecklistExample />
  </Section>;
}
