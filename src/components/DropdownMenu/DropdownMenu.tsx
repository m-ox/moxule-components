import { Fragment, useRef, useState, type ReactNode } from "react";
import { AnchoredPanel, type AnchoredPanelProps } from "../Popover/AnchoredPanel";
import { Spacer } from "../Spacer/Spacer";

export interface DropdownMenuItem {
  id: string;
  label: string;
  disabled?: boolean;
  onSelect?: () => void;
  icon?: ReactNode;
  separatorBefore?: boolean;
}
export interface DropdownMenuProps extends Omit<AnchoredPanelProps, "children"> {
  label: string;
  items: readonly DropdownMenuItem[];
  onSelect?: (id: string) => void;
}

export function DropdownMenu({ items, onSelect, open: controlled, defaultOpen = false, onOpenChange, ...props }: DropdownMenuProps) {
  const [localOpen, setLocalOpen] = useState(defaultOpen);
  const search = useRef({ text: "", time: 0 });
  const change = (open: boolean) => { if (open) search.current = { text: "", time: 0 }; if (controlled === undefined) setLocalOpen(open); onOpenChange?.(open); };
  return <AnchoredPanel {...props} menu open={controlled ?? localOpen} onOpenChange={change} onPanelKeyDown={(event, close) => {
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)'));
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    let target: HTMLButtonElement | undefined;
    if (event.key === "ArrowDown") target = buttons[(index + 1) % buttons.length];
    else if (event.key === "ArrowUp") target = buttons[(index - 1 + buttons.length) % buttons.length];
    else if (event.key === "Home") target = buttons[0];
    else if (event.key === "End") target = buttons[buttons.length - 1];
    else if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(); return; }
    else if (event.key.length === 1 && event.key !== " " && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const previous = search.current;
      const letter = event.key.toLocaleLowerCase();
      const text = Date.now() - previous.time < 500 ? previous.text + letter : letter;
      search.current = { text, time: Date.now() };
      const query = [...text].every((value) => value === letter) ? letter : text;
      target = [...buttons.slice(index + 1), ...buttons.slice(0, index + 1)].find((button) => button.textContent?.trim().toLocaleLowerCase().startsWith(query));
    }
    if (target) { event.preventDefault(); target.focus(); }
  }}>
    {items.map((item, index) => <Fragment key={item.id}>
      {item.separatorBefore && index > 0 ? <Spacer line height={0.75} /> : null}
      <button type="button" role="menuitem" tabIndex={-1} disabled={item.disabled} className="mx-dropdown-menu-item" onClick={(event) => {
        // Return to the trigger before invoking actions that may move focus elsewhere.
        const root = event.currentTarget.closest(".mx-anchored-root");
        change(false);
        root?.querySelector<HTMLElement>("button")?.focus();
        item.onSelect?.(); onSelect?.(item.id);
      }}>{item.icon && <span aria-hidden="true">{item.icon}</span>}{item.label}</button>
    </Fragment>)}
  </AnchoredPanel>;
}
