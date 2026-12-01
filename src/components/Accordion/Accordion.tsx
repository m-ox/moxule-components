import { useId, useState, type HTMLAttributes, type ReactNode } from "react";
import { ChevronDown } from "../icons/ChevronDown";

export interface AccordionItem { id: string; title: ReactNode; content: ReactNode; disabled?: boolean; }
export interface AccordionProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  items: readonly AccordionItem[];
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: string[]) => void;
  multiple?: boolean;
  headingLevel?: "h2" | "h3" | "h4" | "h5" | "h6";
}
export function Accordion({ items, value, defaultValue = [], onValueChange, multiple = false, headingLevel: Heading = "h3", className, ...props }: AccordionProps) {
  const id = useId();
  const [local, setLocal] = useState<readonly string[]>(defaultValue);
  const selected = value ?? local;
  return <div {...props} className={["mx-accordion", className].filter(Boolean).join(" ")}>
    {items.map((item, index) => {
      const expanded = selected.includes(item.id);
      const triggerId = `${id}-trigger-${index}`;
      const panelId = `${id}-panel-${index}`;
      return <div key={item.id} className="mx-accordion-item" data-mx-expanded={expanded}>
        <Heading className="mx-accordion-heading"><button id={triggerId} type="button" className="mx-accordion-trigger" aria-expanded={expanded} aria-controls={panelId} disabled={item.disabled} onClick={() => {
          const next = expanded ? selected.filter((key) => key !== item.id) : multiple ? [...selected, item.id] : [item.id];
          if (value === undefined) setLocal(next);
          onValueChange?.(next);
        }} onKeyDown={(event) => {
          const buttons = Array.from(event.currentTarget.closest(".mx-accordion")!.querySelectorAll<HTMLButtonElement>(".mx-accordion-trigger:not(:disabled)"));
          const current = buttons.indexOf(event.currentTarget);
          const next = event.key === "ArrowDown" ? (current + 1) % buttons.length : event.key === "ArrowUp" ? (current - 1 + buttons.length) % buttons.length : event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : undefined;
          if (next !== undefined) { event.preventDefault(); buttons[next]?.focus(); }
        }}>{item.title}<span className="mx-accordion-chevron" aria-hidden="true"><ChevronDown /></span></button></Heading>
        <div id={panelId} role="region" aria-labelledby={triggerId} aria-hidden={!expanded || undefined} ref={(node) => { if (node) { if (expanded) node.removeAttribute("inert"); else node.setAttribute("inert", ""); } }} className="mx-accordion-panel"><div className="mx-accordion-clip"><div className="mx-accordion-content">{item.content}</div></div></div>
      </div>;
    })}
  </div>;
}
