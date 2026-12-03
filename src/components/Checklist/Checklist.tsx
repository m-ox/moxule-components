import { forwardRef, useRef, useState, type CSSProperties, type FieldsetHTMLAttributes, type ReactNode } from "react";
import { Checkbox } from "../Checkbox/Checkbox";
import { useFormReset } from "../FormField/useFormReset";

export interface ChecklistItem { id: string; label: ReactNode; disabled?: boolean; }
export interface ChecklistProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "children" | "onChange" | "defaultValue"> {
  legend: ReactNode;
  items: readonly ChecklistItem[];
  value?: readonly string[];
  defaultValue?: readonly string[];
  onChange?: (completed: string[]) => void;
  showProgress?: boolean;
  sx?: CSSProperties;
  class?: string;
}

export const Checklist = forwardRef<HTMLFieldSetElement, ChecklistProps>(function Checklist({
  legend, items, value, defaultValue = [], onChange, showProgress = true, name, form, disabled,
  sx, style, className, class: classProp, ...props
}, ref) {
  const [local, setLocal] = useState<readonly string[]>(defaultValue);
  const probe = useRef<HTMLInputElement>(null);
  useFormReset(probe, () => { if (value === undefined) setLocal(defaultValue); }, form);
  const selected = items.filter((item) => (value ?? local).includes(item.id)).map((item) => item.id);
  return <fieldset {...props} ref={ref} form={form} disabled={disabled}
    className={["mx-checklist", className, classProp].filter(Boolean).join(" ")} style={{ ...sx, ...style }}>
    <legend>{legend}</legend>
    <input ref={probe} type="hidden" form={form} />
    {showProgress ? <div className="mx-checklist-progress">
      <progress aria-label="Checklist completion" max={items.length || 1} value={selected.length} />
      <span>{selected.length}/{items.length} complete</span>
    </div> : null}
    <ul>{items.map((item) => <li key={item.id} data-mx-completed={selected.includes(item.id) || undefined}>
      <Checkbox label={item.label} name={name} form={form} value={item.id} checked={selected.includes(item.id)}
        disabled={disabled || item.disabled} onChange={(event) => {
          const next = event.target.checked ? [...selected, item.id] : selected.filter((id) => id !== item.id);
          if (value === undefined) setLocal(next);
          onChange?.(next);
        }} />
    </li>)}</ul>
  </fieldset>;
});
