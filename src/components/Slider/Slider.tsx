import { forwardRef, useImperativeHandle, useRef, useState, type CSSProperties, type InputHTMLAttributes, type ReactNode } from "react";
import { FormField } from "../FormField/FormField";
import { useFormReset } from "../FormField/useFormReset";

export interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange" | "children"> {
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  reserveErrorSpace?: boolean;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  formatValue?: (value: number) => string;
  fillColor?: string;
  trackColor?: string;
  thumbColor?: string;
  sx?: CSSProperties;
  class?: string;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider({
  label, description, error, reserveErrorSpace, value, defaultValue = 0, onChange, formatValue = String,
  min = 0, max = 100, step = 1, fillColor, trackColor, thumbColor, className, class: classProp, sx, style, id,
  "aria-describedby": describedBy, "aria-invalid": invalid, ...props
}, ref) {
  const normalize = (number: number) => {
    const lower = Number(min), upper = Math.max(lower, Number(max));
    const clamped = Math.max(lower, Math.min(upper, Number.isFinite(number) ? number : lower));
    const increment = Number(step);
    return Number.isFinite(increment) && increment > 0
      ? Math.min(upper, Number((lower + Math.round((clamped - lower) / increment) * increment).toPrecision(15))) : clamped;
  };
  const [local, setLocal] = useState(() => normalize(defaultValue));
  const current = normalize(value ?? local);
  const range = Number(max) - Number(min);
  const progress = range > 0 ? (current - Number(min)) / range : 0;
  const sliderStyle = {
    "--mx-slider-fill-end": `calc(${progress * 100}% + ${10 - progress * 20}px)`,
    ...(fillColor !== undefined && { "--mx-slider-fill-color": fillColor }),
    ...(trackColor !== undefined && { "--mx-slider-track-color": trackColor }),
    ...(thumbColor !== undefined && { "--mx-slider-thumb-color": thumbColor }),
    ...sx, ...style,
  } as CSSProperties;
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!);
  useFormReset(input, () => { if (value === undefined) setLocal(normalize(defaultValue)); }, props.form);
  return <FormField id={id} label={label} description={description} error={error} required={props.required}
    reserveErrorSpace={reserveErrorSpace} describedBy={describedBy} invalid={invalid}>
    {(control) => <div className="mx-slider-row">
      <input {...props} {...control} ref={input} type="range" min={min} max={max} step={step} value={current}
        aria-valuetext={formatValue(current)} className={["mx-slider", className, classProp].filter(Boolean).join(" ")}
        style={sliderStyle} onChange={(event) => { const next = event.currentTarget.valueAsNumber; if (value === undefined) setLocal(next); onChange?.(next); }} />
      <output htmlFor={control.id} className="mx-slider-value" aria-hidden="true">{formatValue(current)}</output>
    </div>}
  </FormField>;
});
