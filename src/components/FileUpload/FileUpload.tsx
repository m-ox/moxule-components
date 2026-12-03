import { FormField } from "../FormField/FormField";
import { useFormReset } from "../FormField/useFormReset";
import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState, type CSSProperties, type InputHTMLAttributes, type ReactNode } from "react";

export interface FileRejection { file: File; message: string; }

export interface FileUploadProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "children"> {
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  reserveErrorSpace?: boolean;
  onFilesChange?: (files: File[]) => void;
  showFileList?: boolean;
  maxFiles?: number;
  maxFileSize?: number;
  validateFile?: (file: File) => string | undefined;
  onFilesReject?: (rejections: FileRejection[]) => void;
  progress?: number;
  sx?: CSSProperties;
  class?: string;
}

export const FileUpload = forwardRef<HTMLInputElement, FileUploadProps>(function FileUpload({
  label, description, error, reserveErrorSpace = false, onFilesChange, onChange, id, sx, class: classProp, className, style,
  showFileList = false, maxFiles, maxFileSize, validateFile, onFilesReject, progress, accept, disabled, form,
  "aria-describedby": describedBy, "aria-invalid": invalid, ...props
}, ref) {
  const generated = useId();
  const inputId = id ?? `${generated}-files`;
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!);
  const [files, setFiles] = useState<File[]>([]);
  const [rejections, setRejections] = useState<FileRejection[]>([]);
  const sync = (next: File[]) => {
    if (!next.length) { input.current!.value = ""; return true; }
    if (typeof DataTransfer === "undefined") return false;
    const transfer = new DataTransfer();
    next.forEach((file) => transfer.items.add(file));
    input.current!.files = transfer.files;
    return true;
  };
  const rejectionText = rejections.map(({ file, message }) => `${file.name}: ${message}`).join(" ");
  const percentage = progress !== undefined ? Math.max(0, Math.min(100, Number.isFinite(progress) ? progress : 0)) : undefined;
  useEffect(() => { input.current?.setCustomValidity(rejectionText); }, [rejectionText]);
  useFormReset(input, () => { setFiles([]); setRejections([]); onFilesChange?.([]); }, form);
  const matches = (file: File) => !accept || accept.split(",").some((entry) => {
    const rule = entry.trim().toLowerCase();
    return rule.startsWith(".") ? file.name.toLowerCase().endsWith(rule)
      : rule.endsWith("/*") ? file.type.toLowerCase().startsWith(rule.slice(0, -1)) : file.type.toLowerCase() === rule;
  });
  return <FormField id={inputId} label={label} description={description} error={error || rejectionText} required={props.required}
    reserveErrorSpace={reserveErrorSpace} describedBy={describedBy} invalid={invalid}>
    {(control) => <>
      <input {...props} {...control} ref={input} type="file" accept={accept} disabled={disabled} form={form}
        className={["mx-file-upload", className, classProp].filter(Boolean).join(" ")} style={{ ...sx, ...style }}
        onChange={(event) => {
          onChange?.(event); if (event.defaultPrevented) return;
          const accepted: File[] = [], rejected: FileRejection[] = [];
          for (const file of Array.from(event.currentTarget.files ?? [])) {
            const message = !matches(file) ? "Choose an accepted file type."
              : maxFileSize !== undefined && file.size > maxFileSize ? `Use a file smaller than ${Math.round(maxFileSize / 1024)} KB.`
                : maxFiles !== undefined && accepted.length >= maxFiles ? `Choose at most ${maxFiles} files.` : validateFile?.(file);
            if (message) rejected.push({ file, message }); else accepted.push(file);
          }
          if (rejected.length && !sync(accepted)) { input.current!.value = ""; accepted.length = 0; }
          setFiles(accepted); setRejections(rejected); onFilesChange?.(accepted);
          if (rejected.length) onFilesReject?.(rejected);
        }} />
      {showFileList && files.length ? <ul className="mx-file-list" aria-label="Selected files">
        {files.map((file, index) => <li key={`${file.name}-${file.lastModified}-${index}`}>
          <span>{file.name}<small>{file.size < 1024 ? `${file.size} B` : `${Math.ceil(file.size / 1024)} KB`}</small></span>
          <button type="button" className="mx-input-action" aria-label={`Remove ${file.name}`} disabled={disabled || typeof DataTransfer === "undefined" && files.length > 1}
            onClick={() => { const next = files.filter((_, position) => position !== index); if (sync(next)) { setFiles(next); setRejections([]); onFilesChange?.(next); } }}>×</button>
        </li>)}
      </ul> : null}
      {percentage !== undefined ? <label className="mx-file-progress">Upload progress <progress max={100} value={percentage} /> <span>{Math.round(percentage)}%</span></label> : null}
    </>}
  </FormField>;
});
