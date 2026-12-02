import { forwardRef, useEffect, useRef, useState } from "react";
import { TextInput, type TextInputProps } from "../TextInput/TextInput";
import { deriveThemeFromColor, normalizeHexColor } from "../../theme/theme";

export interface ColorPickerProps extends Omit<TextInputProps, "type" | "value" | "defaultValue" | "onChange"> {
  value?: string;
  defaultValue?: string;
  /** Hex drafts may be incomplete; normalizeHexColor validates before application. */
  onChange?: (value: string) => void;
  pickerLabel?: string;
}

export const ColorPicker = forwardRef<HTMLInputElement, ColorPickerProps>(function ColorPicker({
  value, defaultValue = "#3f618f", onChange, pickerLabel, label, description, error, reserveErrorSpace,
  disabled, readOnly, className, class: classProp, sx, style, ...props
}, ref) {
  const [local, setLocal] = useState(defaultValue);
  const current = value ?? local;
  const valid = normalizeHexColor(current);
  const lastValid = useRef(normalizeHexColor(defaultValue) ?? "#3f618f");
  useEffect(() => { if (valid) lastValid.current = valid; }, [valid]);
  const swatch = valid ?? lastValid.current;
  const brushTone = deriveThemeFromColor(swatch, "light").buttonPrimaryText === "#000000" ? "dark" : "light";
  const change = (next: string) => { if (value === undefined) setLocal(next); onChange?.(next); };
  return <div className={["mx-color-picker", className, classProp].filter(Boolean).join(" ")} style={{ ...sx, ...style }} data-mx-description={description != null || undefined}>
    <TextInput {...props} ref={ref} label={label} description={description} error={error} reserveErrorSpace={reserveErrorSpace}
      disabled={disabled} readOnly={readOnly} value={current} onChange={(event) => change(event.target.value)} autoCapitalize="none" spellCheck={false} />
    <input type="color" className="mx-color-picker-swatch" value={swatch} disabled={disabled || readOnly}
      aria-label={pickerLabel ?? (typeof label === "string" ? `${label} picker` : "Choose color")}
      onChange={(event) => change(event.target.value)} />
    <svg className="mx-color-picker-brush" data-mx-tone={brushTone} data-mx-disabled={disabled || readOnly || undefined} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="m9 11 9-8a2.1 2.1 0 0 1 3 3l-8 9m-4-4 4 4" />
      <path d="M11 14c-1.5-1.5-4-1.2-5 1-1 2 0 4-4 6 5 1 9-1 10-4 .4-1.1.1-2.1-1-3Z" />
    </svg>
  </div>;
});
