import { Section } from "../../../index";
import { DrawerExample } from "../../components/examples/DrawerExample";
import { ModalExample } from "../../components/examples/ModalExample";
import { PopoverExample, AccordionExample, DropdownMenuExample } from "../../components/examples/DisclosureExamples";
import { SectionNavExample, TabsExample } from "../../components/examples/TabsAndLoadingExamples";
import { UserMenuExample } from "../../components/examples/UserMenuExample";

export function InteractionComponentsPage() {
  return <Section title="Interaction Components" description="Reveal more, switch views, and keep related actions close." headingLevel="h1" headingProps={{ className: "mx-demo-title" }} className="mx-demo-stack">
    <div className="mx-demo-controls-grid"><DrawerExample /><ModalExample /><PopoverExample /><AccordionExample /><DropdownMenuExample /><UserMenuExample /><TabsExample /><SectionNavExample /></div>
  </Section>;
}
