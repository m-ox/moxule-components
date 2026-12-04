import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { Button } from "../Button/Button";
import { Text } from "../Typography/Text";
import { Markdown } from "./Markdown";
import { MarkdownToolbar } from "./MarkdownToolbar";
import { downloadMarkdown } from "./download";
import { formatMarkdown, type MarkdownCommand, type MarkdownSelection } from "./formatting";

export interface MarkdownEditorProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "onChange" | "defaultValue"> {
  value?: string;
  defaultValue?: string;
  onChange?: (markdown: string) => void;
  textAlign?: "left" | "center";
  onTextAlignChange?: (alignment:"left"|"center")=>void;
  onSave?: (markdown: string) => void | Promise<void>;
  label?: ReactNode;
  description?: ReactNode;
  name?: string;
  placeholder?: string;
  rows?: number;
  disabled?: boolean;
  readOnly?: boolean;
  compact?: boolean;
  textareaFirst?: boolean;
  showStatus?: boolean;
  showHint?: boolean;
  saveLabel?: string;
  downloadFileName?: string | false;
  textareaProps?: Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "defaultValue" | "onChange" | "children" | "disabled" | "readOnly" | "name" | "rows" | "placeholder">;
  sx?: CSSProperties;
  class?: string;
}

interface History {
  entries: MarkdownSelection[];
  index: number;
}

function continuedListPrefix(line: string): string | undefined {
  const task = line.match(/^(\s*)([-+*])\s+\[[ xX]\]\s+/);
  if (task) return `${task[1]}${task[2]} [ ] `;
  const ordered = line.match(/^(\s*)(\d+)\.\s+/);
  if (ordered) return `${ordered[1]}${Number(ordered[2]) + 1}. `;
  const bullet = line.match(/^(\s*)([-+*])\s+/);
  if (bullet) return `${bullet[1]}${bullet[2]} `;
}

export function MarkdownEditor({
  value,
  defaultValue = "",
  onChange,
  onSave, textAlign="left",onTextAlignChange,
  label = "Markdown",
  description,
  name,
  placeholder = "Start writing…",
  rows = 14,
  disabled = false,
  readOnly = false,
  compact = false,
  textareaFirst = false,
  showStatus = true,
  showHint = true,
  saveLabel = "Save",
  downloadFileName = "document.md",
  textareaProps,
  sx,
  class: classProp,
  className,
  style,
  ...props
}: MarkdownEditorProps) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const content = value ?? internalValue;
  const [preview, setPreview] = useState(false);
  const [savedValue, setSavedValue] = useState(content);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [history, setHistory] = useState<History>(() => ({ entries: [{ value: content, start: 0, end: 0 }], index: 0 }));
  const historyRef = useRef(history);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const pendingSelection = useRef<MarkdownSelection>();
  const pendingScroll=useRef<{top:number;left:number}>();
  const mounted = useRef(false);
  const saving = useRef(false);
  const generatedId = useId();
  const inputId = textareaProps?.id ?? `${generatedId}-input`;
  const descriptionId = `${generatedId}-description`;
  const hintId = `${generatedId}-hint`;
  const previewId = `${generatedId}-preview`;
  const editable = !disabled && !readOnly;

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  // An externally loaded document starts a fresh undo history.
  useEffect(() => {
    const current = historyRef.current;
    if (current.entries[current.index].value !== content) {
      const next = { entries: [{ value: content, start: 0, end: 0 }], index: 0 };
      historyRef.current = next;
      setHistory(next);
    }
  }, [content, history]);

  useLayoutEffect(() => {
    const selection = pendingSelection.current;
    if (selection && textarea.current?.value === selection.value) {
      const scrollTop=pendingScroll.current?.top??textarea.current.scrollTop;
      const scrollLeft=pendingScroll.current?.left??textarea.current.scrollLeft;
      textarea.current.focus({preventScroll:true});
      textarea.current.setSelectionRange(selection.start, selection.end);
      textarea.current.scrollTop=scrollTop;textarea.current.scrollLeft=scrollLeft;
      pendingSelection.current = undefined;pendingScroll.current=undefined;
    }
  }, [content, history]);

  const publish = (next: string) => {
    if (value === undefined) setInternalValue(next);
    onChange?.(next);
    if (!saving.current) setStatus("idle");
  };

  const update = (selection: MarkdownSelection, restoreSelection = true) => {
    if (!editable) return;
    const current = historyRef.current;
    const entries = current.entries.slice(0, current.index + 1);
    entries[entries.length - 1] = {
      value: content,
      start: Math.min(textarea.current?.selectionStart ?? 0, content.length),
      end: Math.min(textarea.current?.selectionEnd ?? 0, content.length)
    };
    if (selection.value !== content) entries.push(selection);
    const kept = entries.slice(-100);
    const next = { entries: kept, index: kept.length - 1 };
    historyRef.current = next;
    setHistory(next);
    if (restoreSelection) {pendingScroll.current={top:textarea.current?.scrollTop??0,left:textarea.current?.scrollLeft??0};pendingSelection.current = selection;}
    publish(selection.value);
  };

  const command = (action: MarkdownCommand | "undo" | "redo") => {
    if (!editable) return;
    if (action === "undo" || action === "redo") {
      const current = historyRef.current;
      const index = current.index + (action === "undo" ? -1 : 1);
      if (index < 0 || index >= current.entries.length) return;
      const next = { ...current, index };
      historyRef.current = next;
      setHistory(next);
      pendingScroll.current={top:textarea.current?.scrollTop??0,left:textarea.current?.scrollLeft??0};
      pendingSelection.current = next.entries[index];
      publish(next.entries[index].value);
      return;
    }
    const start = textarea.current?.selectionStart ?? content.length;
    const end = textarea.current?.selectionEnd ?? start;
    update(formatMarkdown(content, start, end, action));
  };

  const save = async () => {
    if (!onSave || !editable || saving.current) return;
    saving.current = true;
    setStatus("saving");
    const snapshot = content;
    try {
      await onSave(snapshot);
      if (mounted.current) {
        setSavedValue(snapshot);
        setStatus("saved");
      }
    } catch {
      if (mounted.current) setStatus("error");
    } finally {
      saving.current = false;
    }
  };

  const dirty = content !== savedValue;
  const statusMessage = status === "saving" ? "Saving…" : status === "error" ? "Couldn't save. Please try again."
    : status === "saved" ? dirty ? "Saved. Newer changes are unsaved." : "Saved."
      : dirty ? "Unsaved changes." : "";

  const topbar = (
        <div className="mx-markdown-editor-topbar">
          <MarkdownToolbar textAlign={textAlign} onTextAlignChange={onTextAlignChange} disabled={!editable} hidden={preview} canUndo={history.index > 0} canRedo={history.index < history.entries.length - 1} onCommand={command} />
          <div className="mx-markdown-editor-actions">
            {compact ? <Button size="sm" variant="secondary" aria-label={preview ? "Switch to write" : "Switch to preview"} aria-controls={preview ? inputId : previewId} onClick={() => setPreview(!preview)}>{preview ? "Write" : "Preview"}</Button> : <div role="group" aria-label="Editor view" className="mx-markdown-editor-actions mx-markdown-view-switch">
              <Button size="sm" variant={preview ? "ghost" : "secondary"} className="mx-markdown-view-button" aria-pressed={!preview} aria-controls={inputId} onClick={() => setPreview(false)}>Write</Button>
              <Button size="sm" variant={preview ? "secondary" : "ghost"} className="mx-markdown-view-button" aria-pressed={preview} aria-controls={previewId} onClick={() => setPreview(true)}>Preview</Button>
            </div>}
            {downloadFileName !== false ? <Button size="sm" variant="secondary" aria-label="Download Markdown" disabled={disabled} onClick={() => downloadMarkdown(content, downloadFileName)}>Download</Button> : null}
            {onSave ? <Button size="sm" disabled={!editable || status === "saving"} aria-busy={status === "saving"} onClick={() => void save()}>{status === "saving" ? "Saving…" : saveLabel}</Button> : null}
          </div>
        </div>
  );

  return (
    <div {...props} data-mx-text-align={textAlign} data-mx-compact={compact || undefined} data-mx-textarea-first={textareaFirst || undefined} className={["mx-markdown-editor", className, classProp].filter(Boolean).join(" ")} style={{ ...sx, ...style }}>
      <label htmlFor={inputId} className="mx-markdown-editor-label">{label}</label>
      {description != null ? <Text id={descriptionId} variant="sm">{description}</Text> : null}
      <div className="mx-markdown-editor-surface">
        {!textareaFirst && topbar}
        <textarea
          {...textareaProps}
          ref={textarea}
          id={inputId}
          name={name}
          value={content}
          rows={rows}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={readOnly}
          hidden={preview}
          className={["mx-markdown-editor-input", textareaProps?.className].filter(Boolean).join(" ")}
          aria-describedby={[description != null ? descriptionId : undefined, showHint ? hintId : undefined, textareaProps?.["aria-describedby"]].filter(Boolean).join(" ")}
          onChange={(event) => update({ value: event.currentTarget.value, start: event.currentTarget.selectionStart, end: event.currentTarget.selectionEnd }, false)}
          onKeyDown={(event) => {
            textareaProps?.onKeyDown?.(event);
            if (event.defaultPrevented || event.nativeEvent.isComposing || event.altKey) return;
            if (editable && event.key === "Enter" && !event.shiftKey && !event.ctrlKey && !event.metaKey) {
              const start = textarea.current?.selectionStart ?? content.length;
              const end = textarea.current?.selectionEnd ?? start;
              if (start === end) {
                const lineStart = start === 0 ? 0 : content.lastIndexOf("\n", start - 1) + 1;
                const lineEnd = content.indexOf("\n", start);
                const line = content.slice(lineStart, lineEnd === -1 ? content.length : lineEnd);
                const prefix = continuedListPrefix(line);
                if (prefix) {
                  event.preventDefault();
                  update({
                    value: `${content.slice(0, start)}\n${prefix}${content.slice(end)}`,
                    start: start + 1 + prefix.length,
                    end: start + 1 + prefix.length,
                  });
                  return;
                }
              }
            }
            if (!event.ctrlKey && !event.metaKey) return;
            const key = event.key.toLowerCase();
            if (key === "s" && onSave) { event.preventDefault(); void save(); }
            else if (editable && ["b", "i", "u", "k", "z", "y"].includes(key)) {
              event.preventDefault();
              command(key === "b" ? "bold" : key === "i" ? "italic" : key === "u" ? "underline" : key === "k" ? "link" : key === "y" || event.shiftKey ? "redo" : "undo");
            }
          }}
        />
        <div id={previewId} role="region" aria-label="Markdown preview" hidden={!preview} className="mx-markdown-editor-preview">
          {preview ? content ? <Markdown preserveLineBreaks>{content}</Markdown> : <Text>Nothing to preview yet.</Text> : null}
        </div>
        {textareaFirst && topbar}
      </div>
      {showHint && <Text id={hintId} variant="sm" className="mx-markdown-editor-hint">Use the toolbar or Ctrl/⌘ + B, I, U, or K to format. Ctrl/⌘ + Z undoes changes.</Text>}
      {showStatus && statusMessage ? <Text role={status === "error" ? "alert" : "status"} variant="sm">{statusMessage}</Text> : null}
    </div>
  );
}
