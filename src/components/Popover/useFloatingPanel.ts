import { useEffect, useLayoutEffect, useState, type CSSProperties, type RefObject } from "react";

export function useFloatingPanel(open: boolean, anchor: RefObject<HTMLElement>, panel: RefObject<HTMLElement>) {
  const [present, setPresent] = useState(open);
  const [position, setPosition] = useState<CSSProperties>({});
  useEffect(() => {
    if (open) { setPresent(true); return; }
    if (!present) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setPresent(false); return; }
    const timer = setTimeout(() => setPresent(false), 160);
    return () => clearTimeout(timer);
  }, [open, present]);
  useLayoutEffect(() => {
    if (!open || !anchor.current || !panel.current) return;
    const update = () => {
      const box = anchor.current!.getBoundingClientRect();
      const height = Math.min(panel.current!.scrollHeight || panel.current!.getBoundingClientRect().height, 320, window.innerHeight - 24);
      const width = Math.min(Math.max(box.width, 240), window.innerWidth - 24);
      const left = Math.max(12, Math.min(box.left, window.innerWidth - width - 12));
      const above = box.bottom + height + 20 > window.innerHeight && box.top > height + 12;
      const top = above ? box.top - height - 8 : Math.min(box.bottom + 8, Math.max(12, window.innerHeight - height - 12));
      setPosition({ left, top, width, maxHeight: Math.min(320, window.innerHeight - 24) });
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(update);
    observer?.observe(panel.current);
    observer?.observe(anchor.current);
    return () => { window.removeEventListener("resize", update); window.removeEventListener("scroll", update, true); observer?.disconnect(); };
  }, [open, present, anchor, panel]);
  return { present: open || present, position };
}
