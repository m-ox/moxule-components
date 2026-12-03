import { forwardRef, useState, type AnchorHTMLAttributes, type CSSProperties } from "react";
import { Image } from "../Image/Image";

export interface LinkPreviewProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children" | "title"> {
  href: string;
  title?: string;
  description?: string;
  siteName?: string;
  imageSrc?: string;
  imageAlt?: string;
  sx?: CSSProperties;
  class?: string;
}

function PreviewImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  return failed ? null : <Image src={src} alt={alt} loading="lazy" className="mx-link-preview-image" onError={() => setFailed(true)} />;
}

function webUrl(href: string) {
  try { const url = new URL(href); return ["https:", "http:"].includes(url.protocol) ? url : undefined; }
  catch { return undefined; }
}

export const LinkPreview = forwardRef<HTMLAnchorElement, LinkPreviewProps>(function LinkPreview({
  href, title, description, siteName, imageSrc, imageAlt = "", target, rel,
  sx, style, className, class: classProp, ...props
}, ref) {
  const url = webUrl(href);
  const host = url?.hostname.replace(/^www\./, "");
  return <a {...props} ref={ref} href={url?.href} aria-disabled={!url || props["aria-disabled"] || undefined}
    target={target} rel={target === "_blank" ? [...new Set([...(rel?.split(/\s+/) ?? []), "noopener", "noreferrer"])].join(" ") : rel}
    className={["mx-link-preview", className, classProp].filter(Boolean).join(" ")} style={{ ...sx, ...style }}>
    {imageSrc && webUrl(imageSrc) ? <PreviewImage key={imageSrc} src={imageSrc} alt={imageAlt} /> : null}
    <span className="mx-link-preview-body">
      <span className="mx-link-preview-title">{title || host || "Link preview"}</span>
      {description ? <span className="mx-link-preview-description">{description}</span> : null}
      <span className="mx-link-preview-source">{siteName || host || "Unavailable link"}</span>
    </span>
  </a>;
});
