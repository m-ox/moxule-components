import { FormField, hasFieldError } from "../FormField/FormField";
import { useFormReset } from "../FormField/useFormReset";
import { numberCodec, numberError, numericValue, type InputDataType } from "./numbers";
import { SearchIcon } from "../icons/SearchIcon";
import { forwardRef, useEffect, useId, useImperativeHandle, useMemo, useRef, useState, type CSSProperties, type InputHTMLAttributes, type ReactNode } from "react";

export type { InputDataType } from "./numbers";

export interface TextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "children" | "value" | "defaultValue" | "prefix"> {
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  reserveErrorSpace?: boolean;
  value?: string | number | null;
  defaultValue?: string | number | null;
  dataType?: InputDataType;
  currency?: string;
  locale?: string;
  fractionDigits?: number;
  onValueChange?: (value: number | null) => void;
  passwordToggle?: boolean;
  clearable?: boolean;
  search?: boolean;
  prefix?: ReactNode;
  suffix?: ReactNode;
  stepper?: boolean;
  sx?: CSSProperties;
  class?: string;
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput({
  label, description, error, reserveErrorSpace = false, id, type = "text", sx, class: classProp, className, style,
  value, defaultValue, dataType = "text", currency = "USD", locale = "en-US", fractionDigits,
  onValueChange, passwordToggle = false, clearable = false, search = false, prefix, suffix, stepper = false,
  onChange, onFocus, onBlur, onKeyDown, disabled, readOnly, name, form, min, max, step,
  "aria-describedby": describedBy, "aria-invalid": invalid, ...props
}, ref) {
  const generated = useId();
  const inputId = id ?? `${generated}-input`;
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!);
  const numeric = dataType !== "text";
  const searchField = !numeric && (search || type === "search");
  const leading = prefix ?? (searchField ? <SearchIcon /> : undefined);
  const codec = useMemo(() => numberCodec(dataType, locale, currency, fractionDigits), [dataType, locale, currency, fractionDigits]);
  const [localNumber, setLocalNumber] = useState(() => numericValue(defaultValue));
  const currentNumber = value !== undefined ? numericValue(value) : localNumber;
  const [draft, setDraft] = useState(() => numeric ? codec.format(value !== undefined ? numericValue(value) : localNumber) : String(value ?? defaultValue ?? ""));
  const focused = useRef(false);
  const [touched, setTouched] = useState(false);
  const [visible, setVisible] = useState(false);
  const notified = useRef<number | null | undefined>();
  const parsed = numeric ? codec.parse(draft) : currentNumber;
  const validation = numeric ? numberError(parsed, min, max, step) : "";
  const fieldError = error || (touched ? validation : undefined);
  useEffect(() => {
    if (!numeric) return;
    if (!focused.current || currentNumber !== notified.current) setDraft(focused.current ? codec.edit(currentNumber) : codec.format(currentNumber));
  }, [numeric, value, codec]);
  useEffect(() => { input.current?.setCustomValidity(validation); }, [validation]);
  useEffect(() => { setVisible(false); }, [type, disabled, search]);
  useFormReset(input, () => {
    if (value === undefined) {
      const initial = numericValue(defaultValue);
      setLocalNumber(initial);
      setDraft(numeric ? codec.format(initial) : String(defaultValue ?? ""));
    }
    setTouched(false); setVisible(false);
  }, form);
  const updateNumber = (next: number | null) => {
    if (value === undefined) setLocalNumber(next);
    notified.current = next;
    onValueChange?.(next);
  };
  const changeStep = (direction: number) => {
    const increment = numericValue(step) ?? 1;
    const base = codec.parse(draft) ?? currentNumber ?? numericValue(min) ?? 0;
    const next = Math.min(numericValue(max) ?? Infinity, Math.max(numericValue(min) ?? -Infinity, Number((base + direction * increment).toPrecision(15))));
    input.current?.focus();
    updateNumber(next); setDraft(codec.edit(next));
  };
  const togglePassword = type === "password" && passwordToggle && !numeric && !searchField;
  const decorated = leading != null || suffix != null || togglePassword || clearable || numeric && stepper;
  return <FormField id={inputId} label={label} description={description} error={fieldError} required={props.required}
    reserveErrorSpace={reserveErrorSpace} describedBy={describedBy} invalid={invalid}>
    {(control) => {
      const field = <input {...props} {...control} ref={input} type={numeric ? "text" : searchField ? "search" : togglePassword && visible ? "text" : type}
        name={numeric ? undefined : name} form={form} disabled={disabled} readOnly={readOnly}
        min={numeric ? undefined : min} max={numeric ? undefined : max} step={numeric ? undefined : step}
        inputMode={props.inputMode ?? (numeric ? dataType === "integer" ? "numeric" : "decimal" : undefined)}
        enterKeyHint={props.enterKeyHint ?? (searchField ? "search" : undefined)}
        role={props.role ?? (numeric && stepper ? "spinbutton" : undefined)}
        aria-valuemin={numeric && stepper ? numericValue(min) ?? undefined : undefined}
        aria-valuemax={numeric && stepper ? numericValue(max) ?? undefined : undefined}
        aria-valuenow={numeric && stepper ? parsed ?? undefined : undefined}
        aria-valuetext={numeric && stepper ? codec.format(parsed ?? null) : undefined}
        value={numeric ? draft : value !== undefined ? value ?? "" : undefined}
        defaultValue={!numeric && value === undefined ? defaultValue ?? undefined : undefined}
        className={["mx-text-input", className, classProp].filter(Boolean).join(" ")} style={{ ...sx, ...style }}
        data-mx-clearable={clearable || undefined}
        onChange={(event) => {
          setDraft(event.target.value);
          if (numeric) { const next = codec.parse(event.target.value); if (next !== undefined) updateNumber(next); }
          onChange?.(event);
        }}
        onFocus={(event) => { focused.current = true; if (numeric && parsed !== undefined) setDraft(codec.edit(parsed)); onFocus?.(event); }}
        onBlur={(event) => {
          if (numeric) {
            const next = codec.parse(draft);
            if (next !== undefined) {
              const rounded = next === null ? null : codec.round(next);
              updateNumber(rounded); setDraft(codec.format(rounded));
            }
          }
          focused.current = false; setTouched(true); onBlur?.(event);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (!event.defaultPrevented && numeric && stepper && !readOnly && !disabled && !event.altKey && !event.ctrlKey && !event.metaKey && ["ArrowUp", "ArrowDown"].includes(event.key)) {
            event.preventDefault(); changeStep(event.key === "ArrowUp" ? 1 : -1);
          }
        }} />;
      return <>
        {decorated ? <div className="mx-text-input-shell" data-mx-invalid={hasFieldError(fieldError) || undefined} data-mx-disabled={disabled || undefined}>
          {leading != null ? <span className="mx-input-affix" aria-hidden="true">{leading}</span> : null}
          {field}
          {suffix != null ? <span className="mx-input-affix" aria-hidden="true">{suffix}</span> : null}
          {clearable && (numeric ? draft : String(value ?? draft)) && !readOnly ? <button type="button" className="mx-input-action" disabled={disabled} aria-label={`Clear ${typeof label === "string" ? label : "input"}`}
            onClick={() => {
              const node = input.current!;
              node.focus();
              Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(node, "");
              node.dispatchEvent(new Event("input", { bubbles: true }));
            }}>×</button> : null}
          {togglePassword ? <button type="button" className="mx-input-action" disabled={disabled} aria-controls={inputId} aria-pressed={visible}
            aria-label={visible ? "Hide password" : "Show password"} onMouseDown={(event) => event.preventDefault()} onClick={() => setVisible(!visible)}>{visible ? "Hide" : "Show"}</button> : null}
          {numeric && stepper ? <span className="mx-input-steppers">
            <button type="button" className="mx-input-action" aria-label="Decrease value" disabled={disabled || readOnly || parsed != null && numericValue(min) !== null && parsed <= Number(min)} onClick={() => changeStep(-1)}>−</button>
            <button type="button" className="mx-input-action" aria-label="Increase value" disabled={disabled || readOnly || parsed != null && numericValue(max) !== null && parsed >= Number(max)} onClick={() => changeStep(1)}>+</button>
          </span> : null}
        </div> : field}
        {numeric && name ? <input type="hidden" name={name} form={form} disabled={disabled} value={parsed == null || validation ? "" : String(parsed)} /> : null}
      </>;
    }}
  </FormField>;
});
