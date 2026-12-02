import { forwardRef, useEffect, useRef, useState } from "react";
import { TextInput, type TextInputProps } from "../TextInput/TextInput";
import { normalizeHexColor } from "../../theme/theme";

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
  const change = (next: string) => { if (value === undefined) setLocal(next); onChange?.(next); };
  return <div className={["mx-color-picker", className, classProp].filter(Boolean).join(" ")} style={{ ...sx, ...style }} data-mx-description={description != null || undefined}>
    <TextInput {...props} ref={ref} label={label} description={description} error={error} reserveErrorSpace={reserveErrorSpace}
      disabled={disabled} readOnly={readOnly} value={current} onChange={(event) => change(event.target.value)} autoCapitalize="none" spellCheck={false} />
    <input type="color" className="mx-color-picker-swatch" value={valid ?? lastValid.current} disabled={disabled || readOnly}
      aria-label={pickerLabel ?? (typeof label === "string" ? `${label} picker` : "Choose color")}
      onChange={(event) => change(event.target.value)} />
  </div>;
});
