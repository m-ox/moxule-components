import { forwardRef, useEffect, useId, useRef, useState } from "react";
import { FieldError } from "../FieldError/FieldError";
import { TextInput, type TextInputProps } from "../TextInput/TextInput";
import { deriveThemeFromColor, normalizeHexColor } from "../../theme/theme";

export interface ColorPickerProps extends Omit<TextInputProps, "type" | "value" | "defaultValue" | "onChange"> {
  value?: string;
  defaultValue?: string;
  /** Hex drafts may be incomplete; normalizeHexColor validates before application. */
  onChange?: (value: string) => void;
  pickerLabel?: string;
  showHexInput?: boolean;
}

export const ColorPicker = forwardRef<HTMLInputElement, ColorPickerProps>(function ColorPicker({
  value, defaultValue = "#3f618f", showHexInput = true, onChange, pickerLabel, label, description, error, reserveErrorSpace,
  disabled, readOnly, className, class: classProp, sx, style, ...props
}, ref) {
  const errorId = `${useId()}-error`;
  const descriptionId = `${errorId}-description`;
  const hasError = error != null && error !== false && error !== "";
  const [local, setLocal] = useState(defaultValue);
  const current = value ?? local;
  const valid = normalizeHexColor(current);
  const lastValid = useRef(normalizeHexColor(defaultValue) ?? "#3f618f");
  useEffect(() => { if (valid) lastValid.current = valid; }, [valid]);
  const swatch = valid ?? lastValid.current;
  const brushTone = deriveThemeFromColor(swatch, "light").buttonPrimaryText === "#000000" ? "dark" : "light";
  const change = (next: string) => { if (value === undefined) setLocal(next); onChange?.(next); };
  return <div className={["mx-color-picker", className, classProp].filter(Boolean).join(" ")} style={{ ...sx, ...style }} data-mx-description={showHexInput && description != null || undefined} data-mx-swatch-only={!showHexInput || undefined}>
    {showHexInput && <TextInput {...props} ref={ref} label={label} description={description} error={error} reserveErrorSpace={reserveErrorSpace}
      disabled={disabled} readOnly={readOnly} value={current} onChange={(event) => change(event.target.value)} autoCapitalize="none" spellCheck={false} />}
    <input {...(!showHexInput ? props : {})} ref={showHexInput ? undefined : ref} type="color" className="mx-color-picker-swatch" value={swatch} disabled={disabled || readOnly}
      aria-invalid={!showHexInput && hasError || undefined} aria-describedby={!showHexInput ? [description != null ? descriptionId : undefined, hasError ? errorId : undefined, props["aria-describedby"]].filter(Boolean).join(" ") || undefined : props["aria-describedby"]}
      aria-label={pickerLabel ?? (!showHexInput ? props["aria-label"] : undefined) ?? (typeof label === "string" ? `${label} picker` : "Choose color")}
      onChange={(event) => change(event.target.value)} />
    <svg className="mx-color-picker-brush" data-mx-tone={brushTone} data-mx-disabled={disabled || readOnly || undefined} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M10 10 16 4a3.4 3.4 0 0 1 4.8 4.8l-6 6a1 1 0 0 1-1.4 0L10 11.4a1 1 0 0 1 0-1.4Z" />
      <path d="M11.6 13.2c-2.6-2-6.1-1.1-6.9 1.8-.6 2 .1 3.8-2.5 5.3 4.9 1.8 10 .3 11.3-2.8.7-1.7-.2-3.3-1.9-4.3Z" />
    </svg>
    {!showHexInput && description != null && <div id={descriptionId} className="mx-text-input-description">{description}</div>}
    {!showHexInput && (reserveErrorSpace ? <div className="mx-field-feedback">{hasError && <FieldError id={errorId}>{error}</FieldError>}</div> : hasError && <FieldError id={errorId}>{error}</FieldError>)}
  </div>;
});
