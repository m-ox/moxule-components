import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { FormField } from "../FormField/FormField";
import { useFormReset } from "../FormField/useFormReset";
import { useFloatingPanel } from "../Popover/useFloatingPanel";
import { ChevronDown } from "../icons/ChevronDown";

export interface ComboboxOption { value: string; label: string; disabled?: boolean; }
interface ComboboxBaseProps {
  label: ReactNode;
  options: readonly ComboboxOption[];
  description?: ReactNode;
  error?: ReactNode;
  reserveErrorSpace?: boolean;
  id?: string;
  name?: string;
  form?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  placeholder?: string;
  emptyMessage?: string;
  className?: string;
  class?: string;
  style?: CSSProperties;
  sx?: CSSProperties;
  "aria-describedby"?: string;
}
export type ComboboxProps = ComboboxBaseProps & (
  | { multiple?: false; value?: string; defaultValue?: string; onChange?: (value: string) => void }
  | { multiple: true; value?: readonly string[]; defaultValue?: readonly string[]; onChange?: (value: string[]) => void }
);

export const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(props, ref) {
  const { options, label, description, error, reserveErrorSpace, id, name, form, required, disabled, readOnly,
    placeholder = "Search options…", emptyMessage = "No matching options.", className, class: classProp, sx, style } = props;
  const initial = () => props.multiple ? [...(props.defaultValue ?? [])] : props.defaultValue ? [props.defaultValue] : [];
  const [local, setLocal] = useState<string[]>(initial);
  const selected: readonly string[] = props.value !== undefined ? props.multiple ? props.value : props.value ? [props.value] : [] : local;
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!);
  const listId = `${useId()}-options`;
  const filtered = options.filter((option) => !searching || option.label.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  const enabled = filtered.map((option, index) => option.disabled ? -1 : index).filter((index) => index >= 0);
  const currentActive = active >= 0 && filtered[active] && !filtered[active].disabled ? active : enabled[0] ?? -1;
  const editable = !disabled && !readOnly;
  const canEdit = () => editable && !input.current?.matches(":disabled");
  const expanded = open && editable;
  const { present, position } = useFloatingPanel(expanded, anchor, panel);
  useEffect(() => {
    if (disabled || readOnly) { setOpen(false); setSearching(false); setQuery(""); }
  }, [disabled, readOnly]);
  useEffect(() => {
    if (expanded) panel.current?.removeAttribute("inert"); else panel.current?.setAttribute("inert", "");
  }, [expanded, present]);
  const change = (next: string[]) => {
    if (props.value === undefined) setLocal(next);
    if (props.multiple) props.onChange?.(next); else props.onChange?.(next[0] ?? "");
  };
  const select = (option: ComboboxOption) => {
    if (!canEdit() || option.disabled) return;
    change(props.multiple ? selected.includes(option.value) ? selected.filter((value) => value !== option.value) : [...selected, option.value] : [option.value]);
    setQuery(""); setSearching(false); setActive(-1);
    if (!props.multiple) setOpen(false);
    input.current?.focus();
  };
  useEffect(() => {
    input.current?.setCustomValidity(required && selected.length === 0 ? "Choose an option from the list." : "");
  }, [required, selected.length]);
  useEffect(() => {
    if (!expanded) return;
    const outside = (event: Event) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) { setOpen(false); setSearching(false); setQuery(""); }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("focusin", outside); };
  }, [expanded]);
  useEffect(() => {
    if (expanded && currentActive >= 0) document.getElementById(`${listId}-${currentActive}`)?.scrollIntoView?.({ block: "nearest" });
  }, [expanded, currentActive, listId]);
  useFormReset(input, () => {
    if (props.value === undefined) setLocal(initial());
    setQuery(""); setSearching(false); setOpen(false); setActive(-1);
  }, form);
  const selectedLabel = options.find((option) => option.value === selected[0])?.label ?? selected[0] ?? "";
  return <div ref={root} className={["mx-combobox", className, classProp].filter(Boolean).join(" ")} style={{ ...sx, ...style }}>
    <FormField id={id} label={label} description={description} error={error} required={required} reserveErrorSpace={reserveErrorSpace} describedBy={props["aria-describedby"]}>
      {(control) => <>
        <div ref={anchor} className="mx-text-input-shell mx-combobox-control" data-mx-disabled={disabled || undefined} data-mx-invalid={Boolean(error) || undefined}>
          {props.multiple && selected.length ? <span className="mx-combobox-chips">
            {selected.map((value) => {
              const option = options.find((option) => option.value === value);
              return <span key={value} className="mx-combobox-chip"><span className="mx-combobox-chip-label">{option?.label ?? value}</span>
                {!readOnly ? <button type="button" className="mx-input-action" disabled={disabled || option?.disabled} aria-label={`Remove ${option?.label ?? value}`}
                  onClick={() => { change(selected.filter((entry) => entry !== value)); input.current?.focus(); }}>×</button> : null}
              </span>;
            })}
          </span> : null}
          <input {...control} ref={input} role="combobox" aria-autocomplete="list" aria-expanded={expanded} aria-controls={expanded ? listId : undefined}
            aria-activedescendant={expanded && currentActive >= 0 ? `${listId}-${currentActive}` : undefined}
            autoComplete="off" className="mx-text-input" form={form} disabled={disabled} readOnly={readOnly} required={required && selected.length === 0} aria-required={required || undefined}
            placeholder={placeholder} value={props.multiple || searching ? query : selectedLabel}
            onClick={() => { if (canEdit()) setOpen(true); }}
            onBlur={(event) => {
              if (!root.current?.contains(event.relatedTarget)) { setOpen(false); setSearching(false); setQuery(""); }
            }}
            onChange={(event) => { setQuery(event.target.value); setSearching(true); setOpen(true); setActive(-1); if (!event.target.value && !props.multiple) change([]); }}
            onKeyDown={(event) => {
              if (!canEdit() || event.nativeEvent.isComposing) return;
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                const direction = event.key === "ArrowDown" ? 1 : -1;
                const index = enabled.indexOf(currentActive);
                setActive(!expanded ? direction === 1 ? enabled[0] ?? -1 : enabled[enabled.length - 1] ?? -1 : enabled[(index + direction + enabled.length) % enabled.length] ?? -1);
                setOpen(true);
              } else if (expanded && ["Home", "End"].includes(event.key)) {
                event.preventDefault(); setActive(event.key === "Home" ? enabled[0] ?? -1 : enabled[enabled.length - 1] ?? -1);
              } else if (expanded && event.key === "Enter") {
                event.preventDefault(); if (currentActive >= 0) select(filtered[currentActive]);
              } else if (event.key === "Escape") {
                if (expanded) { event.preventDefault(); event.stopPropagation(); }
                setOpen(false); setSearching(false); setQuery("");
              } else if (event.key === "Tab") { setOpen(false); setSearching(false); setQuery(""); }
              else if (props.multiple && event.key === "Backspace" && !query && selected.length) {
                const last = selected[selected.length - 1];
                if (!options.find((option) => option.value === last)?.disabled) change(selected.slice(0, -1));
              }
            }} />
          <button type="button" className="mx-input-action mx-combobox-toggle" tabIndex={-1}
            disabled={!editable} aria-label={`${expanded ? "Hide" : "Show"} ${typeof label === "string" ? label : "selection"} options`}
            aria-expanded={expanded} aria-controls={expanded ? listId : undefined}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              if (!canEdit()) return;
              input.current?.focus();
              setOpen(!expanded); setQuery(""); setSearching(false); setActive(-1);
            }}><ChevronDown /></button>
        </div>
        {name ? selected.map((value) => <input key={value} type="hidden" name={name} value={value} disabled={disabled} form={form} />) : null}
        {present ? <div ref={panel} id={listId} role="listbox" aria-label={typeof label === "string" ? label : "Options"}
          aria-multiselectable={props.multiple || undefined} aria-hidden={!expanded || undefined}
          className="mx-anchored-panel mx-combobox-options" data-mx-state={expanded ? "open" : "closing"} style={position}
          onMouseDown={(event) => event.preventDefault()}>
          {filtered.map((option, index) => <div key={option.value} id={`${listId}-${index}`} role="option" aria-selected={selected.includes(option.value)} aria-disabled={option.disabled || undefined}
            className="mx-combobox-option" data-mx-active={currentActive === index || undefined}
            onMouseMove={() => { if (!option.disabled) setActive(index); }} onClick={() => select(option)}>{option.label}{selected.includes(option.value) ? <span aria-hidden="true">✓</span> : null}</div>)}
          {!filtered.length ? <div className="mx-combobox-empty">{emptyMessage}</div> : null}
        </div> : null}
      </>}
    </FormField>
  </div>;
});
