import { cloneElement, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactElement, type ReactNode } from "react";

export interface AnchoredPanelProps {
  /** A button component that forwards native button props. */
  trigger: ReactElement;
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: "start" | "end";
  tail?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function AnchoredPanel({ trigger, children, open: controlled, defaultOpen = false, onOpenChange, align = "start", tail = false, className, style, label, menu = false, onPanelKeyDown }: AnchoredPanelProps & { label: string; menu?: boolean; onPanelKeyDown?: (event: KeyboardEvent<HTMLDivElement>, close: () => void) => void }) {
  const [localOpen, setLocalOpen] = useState(defaultOpen);
  const open = controlled ?? localOpen;
  const [present, setPresent] = useState(open);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement | null>(null);
  const triggerNode = useRef<HTMLElement | null>(null);
  const firstFocus = useRef("first");
  const id = useId();
  const [position, setPosition] = useState<CSSProperties>({});
  const [side, setSide] = useState<"top" | "bottom">("bottom");
  const change = useCallback((next: boolean, restore = false) => {
    if (controlled === undefined) setLocalOpen(next);
    onOpenChange?.(next);
    if (!next && restore) triggerNode.current?.focus();
  }, [controlled, onOpenChange]);

  useEffect(() => {
    if (open) { setPresent(true); return; }
    if (!present) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setPresent(false); return; }
    const timer = setTimeout(() => setPresent(false), 160);
    return () => clearTimeout(timer);
  }, [open, present]);

  useLayoutEffect(() => {
    if (!open || !panel.current) return;
    triggerNode.current ??= root.current?.querySelector<HTMLElement>("button, [role=button]") ?? null;
    const update = () => {
      const anchor = triggerNode.current?.getBoundingClientRect();
      const box = panel.current?.getBoundingClientRect();
      if (!anchor || !box) return;
      const left = Math.max(12, Math.min(align === "end" ? anchor.right - box.width : anchor.left, window.innerWidth - box.width - 12));
      const gap = tail ? 12 : 8;
      const above = anchor.bottom + box.height + gap + 12 > window.innerHeight && anchor.top > box.height + gap + 12;
      const top = above ? anchor.top - box.height - gap : Math.min(anchor.bottom + gap, Math.max(12, window.innerHeight - box.height - 12));
      setSide(above ? "top" : "bottom");
      setPosition({ left, top, ...(tail ? { "--mx-anchored-tail-x": `${Math.max(20, Math.min(anchor.left + anchor.width / 2 - left, box.width - 20))}px` } : {}) } as CSSProperties);
    };
    update();
    const options = panel.current.querySelectorAll<HTMLElement>(menu ? '[role="menuitem"]:not(:disabled)' : 'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]');
    ((firstFocus.current === "last" ? options[options.length - 1] : options[0]) ?? panel.current).focus();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(update);
    observer?.observe(panel.current);
    return () => { window.removeEventListener("resize", update); window.removeEventListener("scroll", update, true); observer?.disconnect(); };
  }, [open, present, align, menu, tail]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) change(false);
    };
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) { event.preventDefault(); change(false, true); }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("focusin", outside); document.removeEventListener("keydown", escape); };
  }, [open, change]);

  const child = trigger as ReactElement<{ onClick?: (event: MouseEvent<HTMLElement>) => void; onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void }>;
  return <div ref={root} className="mx-anchored-root">
    {cloneElement(child, {
      ...{ "aria-haspopup": menu ? "menu" : "dialog", "aria-expanded": open, "aria-controls": open ? id : undefined },
      onClick: (event: MouseEvent<HTMLElement>) => {
        child.props.onClick?.(event);
        if (event.defaultPrevented) return;
        triggerNode.current = event.currentTarget;
        firstFocus.current = "first";
        change(!open);
      },
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        child.props.onKeyDown?.(event);
        if (!menu || event.defaultPrevented || !["ArrowDown", "ArrowUp"].includes(event.key)) return;
        event.preventDefault();
        triggerNode.current = event.currentTarget;
        firstFocus.current = event.key === "ArrowUp" ? "last" : "first";
        change(true);
      }
    })}
    {(open || present) && <div ref={(node) => { panel.current = node; if (node) { if (open) node.removeAttribute("inert"); else node.setAttribute("inert", ""); } }} id={id} role={menu ? "menu" : "dialog"} aria-label={label} aria-hidden={!open || undefined} tabIndex={-1}
      className={["mx-anchored-panel", menu ? "mx-dropdown-menu" : "mx-popover", className].filter(Boolean).join(" ")} data-mx-state={open ? "open" : "closing"} data-mx-side={side} data-mx-tail={tail || undefined} style={{ ...position, ...style }}
      onKeyDown={(event) => onPanelKeyDown?.(event, () => change(false, true))}>
      {tail ? <div className="mx-anchored-content">{children}</div> : children}
    </div>}
  </div>;
}
