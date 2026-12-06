import { forwardRef, useEffect, useId, useRef, useState } from "react";
import { FieldError } from "../FieldError/FieldError";
import { TextInput, type TextInputProps } from "../TextInput/TextInput";
import { normalizeHexColor } from "../../theme/theme";

export interface ColorPickerProps extends Omit<TextInputProps, "type" | "value" | "defaultValue" | "onChange" | "dataType" | "currency" | "locale" | "fractionDigits" | "onValueChange" | "passwordToggle" | "clearable" | "search" | "prefix" | "suffix" | "stepper"> {
  value?: string;
  defaultValue?: string;
  /** Hex drafts may be incomplete; normalizeHexColor validates before application. */
  onChange?: (value: string) => void;
  /** Native chooser confirmation, separate from live input changes. */
  onCommit?: (value: string) => void;
  pickerLabel?: string;
  showHexInput?: boolean;
}

export const ColorPicker = forwardRef<HTMLInputElement, ColorPickerProps>(function ColorPicker({
  value, defaultValue = "#3f618f", showHexInput = true, onChange, onCommit, pickerLabel, label, description, error, reserveErrorSpace,
  disabled, readOnly, className, class: classProp, sx, style, ...props
}, ref) {
  const nativeInput=useRef<HTMLInputElement|null>(null);
  useEffect(()=>{
    const input=nativeInput.current;if(!input||!onCommit)return;
    const commit=()=>onCommit(input.value);
    input.addEventListener("change",commit);
    return()=>input.removeEventListener("change",commit);
  },[onCommit]);
  const errorId = `${useId()}-error`;
  const descriptionId = `${errorId}-description`;
  const hasError = error != null && error !== false && error !== "";
  const [local, setLocal] = useState(defaultValue);
  const current = value ?? local;
  const valid = normalizeHexColor(current);
  const lastValid = useRef(normalizeHexColor(defaultValue) ?? "#3f618f");
  useEffect(() => { if (valid) lastValid.current = valid; }, [valid]);
  const swatch = valid ?? lastValid.current;
  const change = (next: string) => { if (value === undefined) setLocal(next); onChange?.(next); };
  return <div className={["mx-color-picker", className, classProp].filter(Boolean).join(" ")} style={{ ...sx, ...style }} data-mx-description={showHexInput && description != null || undefined} data-mx-swatch-only={!showHexInput || undefined}>
    {showHexInput && <TextInput {...props} ref={ref} label={label} description={description} error={error} reserveErrorSpace={reserveErrorSpace}
      disabled={disabled} readOnly={readOnly} value={current} onChange={(event) => change(event.target.value)} autoCapitalize="none" spellCheck={false} />}
    <input {...(!showHexInput ? props : {})} ref={node=>{nativeInput.current=node;if(!showHexInput){if(typeof ref==="function")ref(node);else if(ref)ref.current=node;}}} type="color" className="mx-color-picker-swatch" value={swatch} disabled={disabled || readOnly}
      aria-invalid={!showHexInput && hasError || undefined} aria-describedby={!showHexInput ? [description != null ? descriptionId : undefined, hasError ? errorId : undefined, props["aria-describedby"]].filter(Boolean).join(" ") || undefined : props["aria-describedby"]}
      aria-label={pickerLabel ?? (!showHexInput ? props["aria-label"] : undefined) ?? (typeof label === "string" ? `${label} picker` : "Choose color")}
      onChange={(event) => change(event.target.value)} />
    {!showHexInput && description != null && <div id={descriptionId} className="mx-text-input-description">{description}</div>}
    {!showHexInput && (reserveErrorSpace ? <div className="mx-field-feedback">{hasError && <FieldError id={errorId}>{error}</FieldError>}</div> : hasError && <FieldError id={errorId}>{error}</FieldError>)}
  </div>;
});
