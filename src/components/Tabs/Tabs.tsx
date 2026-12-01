import { useId, useRef, useState, type HTMLAttributes, type ReactNode } from "react";

export interface TabItem {
  id: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}
export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  label: string;
  items: readonly TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  activation?: "automatic" | "manual";
}

export function Tabs({ label, items, value, defaultValue, onValueChange, activation = "automatic", className, ...props }: TabsProps) {
  const prefix = useId();
  const [localValue, setLocalValue] = useState(defaultValue ?? items.find((item) => !item.disabled)?.id);
  const selected = value ?? localValue;
  const list = useRef<HTMLDivElement>(null);
  const select = (id: string) => {
    if (value === undefined) setLocalValue(id);
    if (id !== selected) onValueChange?.(id);
  };
  return <div {...props} className={["mx-tabs", className].filter(Boolean).join(" ")}>
    <div ref={list} className="mx-tab-list" role="tablist" aria-label={label}>
      {items.map((item, index) => <button key={item.id} type="button" role="tab" className="mx-tab" id={`${prefix}-tab-${index}`} aria-controls={`${prefix}-panel-${index}`} aria-selected={selected === item.id} tabIndex={selected === item.id ? 0 : -1} disabled={item.disabled}
        onClick={() => select(item.id)} onKeyDown={(event) => {
          const enabled = items.filter((tab) => !tab.disabled);
          const current = enabled.findIndex((tab) => tab.id === item.id);
          const rtl = getComputedStyle(list.current!).direction === "rtl";
          const forward = rtl ? "ArrowLeft" : "ArrowRight";
          const backward = rtl ? "ArrowRight" : "ArrowLeft";
          const next = event.key === forward ? (current + 1) % enabled.length : event.key === backward ? (current - 1 + enabled.length) % enabled.length : event.key === "Home" ? 0 : event.key === "End" ? enabled.length - 1 : undefined;
          if (next === undefined) return;
          event.preventDefault();
          const nextItem = enabled[next];
          list.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[items.indexOf(nextItem)]?.focus();
          if (activation === "automatic") select(nextItem.id);
        }}>{item.label}</button>)}
    </div>
    {items.map((item, index) => <div key={item.id} role="tabpanel" id={`${prefix}-panel-${index}`} aria-labelledby={`${prefix}-tab-${index}`} tabIndex={0} hidden={selected !== item.id} className="mx-tab-panel">{item.content}</div>)}
  </div>;
}
