import { useEffect, useId, useLayoutEffect, useRef, useState, type HTMLAttributes, type MouseEvent, type ReactElement, type ReactNode } from "react";

export interface SectionNavItem {
  id: string;
  label: ReactNode;
  href: string;
}
export interface SectionNavLinkProps {
  href: string;
  className: string;
  "aria-current": "page" | undefined;
  onClick: (event: MouseEvent<HTMLAnchorElement>) => void;
  children: ReactNode;
}
export interface SectionNavProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  label: string;
  items: readonly SectionNavItem[];
  current?: string;
  onNavigate?: (item: SectionNavItem, event: MouseEvent<HTMLAnchorElement>) => void;
  renderLink?: (item: SectionNavItem, props: SectionNavLinkProps) => ReactElement;
  perPage?: number;
  compactQuery?: string;
}

function useMatch(query: string) {
  const read = () => typeof window !== "undefined" && !!window.matchMedia?.(query).matches;
  const [matches, setMatches] = useState(read);
  useEffect(() => {
    const media = window.matchMedia?.(query);
    if (!media) return;
    const changed = () => setMatches(media.matches);
    changed();
    media.addEventListener?.("change", changed);
    return () => media.removeEventListener?.("change", changed);
  }, [query]);
  return matches;
}

export function SectionNav({ label, items, current, onNavigate, renderLink, perPage = 3, compactQuery = "(max-width: 650px)", className, ...props }: SectionNavProps) {
  const id = useId();
  const nav = useRef<HTMLElement>(null);
  const compact = useMatch(compactQuery);
  const size = Math.max(1, perPage);
  const pages = Math.ceil(items.length / size);
  const home = Math.max(0, Math.floor(items.findIndex((item) => item.id === current) / size));
  const [page, setPage] = useState(home);
  useEffect(() => setPage(home), [home, current, compact]);
  const paged = compact && pages > 1;
  const shown = Math.min(page, pages - 1);
  const visible = paged ? items.slice(shown * size, shown * size + size) : items;
  const last = shown === pages - 1;

  // The highlight is one shape that slides between links, so it is measured from the current one.
  useLayoutEffect(() => {
    const bar = nav.current;
    if (!bar) return;
    const selected = bar.querySelector<HTMLElement>('[aria-current="page"]');
    if (!selected) { delete bar.dataset.indicator; return; }
    const measure = () => {
      if (!selected.offsetWidth) return;
      bar.style.setProperty("--mx-section-left", `${selected.offsetLeft}px`);
      bar.style.setProperty("--mx-section-top", `${selected.offsetTop}px`);
      bar.style.setProperty("--mx-section-width", `${selected.offsetWidth}px`);
      bar.style.setProperty("--mx-section-height", `${selected.offsetHeight}px`);
      bar.dataset.indicator = "true";
    };
    measure();
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
    observer?.observe(bar);
    bar.querySelectorAll("a").forEach((link) => observer?.observe(link));
    return () => observer?.disconnect();
  }, [current, paged, shown, items]);

  return <div {...props} className={["mx-section-nav", className].filter(Boolean).join(" ")}>
    <nav ref={nav} id={id} className="mx-section-nav-list" aria-label={label}>
      {visible.map((item) => {
        const link: SectionNavLinkProps = {
          href: item.href,
          className: "mx-section-nav-link",
          "aria-current": item.id === current ? "page" : undefined,
          onClick: (event) => onNavigate?.(item, event),
          children: item.label
        };
        return <span key={item.id} className="mx-section-nav-item">{renderLink ? renderLink(item, link) : <a {...link} />}</span>;
      })}
    </nav>
    {paged && <button type="button" className="mx-section-nav-arrow" aria-label={last ? "Previous sections" : "More sections"} aria-controls={id} onClick={() => setPage(last ? 0 : shown + 1)}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d={last ? "m14 6-6 6 6 6" : "m10 6 6 6-6 6"} /></svg>
    </button>}
  </div>;
}
