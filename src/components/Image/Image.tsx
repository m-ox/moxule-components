import {ImageFrame} from './ImageFrame';
import {ImagePlaceholder} from './ImagePlaceholder';
import { useEffect, useRef, useState, type CSSProperties, type ImgHTMLAttributes } from "react";

export interface ImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  /** Reserve a skeleton surface until the browser finishes decoding. */
  placeholder?: boolean;
  /** Fill the available width while retaining the intrinsic aspect ratio. */
  fluid?:boolean;
  /** Placeholder shape before dimensions are known; defaults to 4/3. */
  aspectRatio?: number;
  sx?: CSSProperties;
  class?: string;
}

function cssDimension(value: number | string | undefined) {
  if (value === undefined) return undefined;
  return typeof value === "number" || /^\d+(\.\d+)?$/.test(value) ? `${value}px` : value;
}

function ImageResource({
  src,
  srcSet,
  sizes,
  alt,
  width,
  height,
  crossOrigin,
  decoding = "async",
  fetchPriority,
  loading,
  referrerPolicy,
  useMap,
  onLoad,
  placeholder = false,
  fluid = false,
  aspectRatio = 4/3,
  onError,
  sx,
  class: classProp,
  className,
  style,
  ...props
}: ImageProps) {
  const [failed, setFailed] = useState(false);
  const [ready,setReady]=useState(false);
  const [naturalRatio,setNaturalRatio]=useState<number>();
  const active=useRef(true);
  useEffect(()=>{active.current=true;return()=>{active.current=false;};},[]);
  const classes = ["mx-image", fluid?"mx-image-fluid":undefined, className, classProp].filter(Boolean).join(" ");

  if (failed || (!src && !srcSet)) {
    const initial = Array.from(alt?.trim() ?? "")[0]?.toUpperCase() ?? "";
    const hasAccessibleName = Boolean(alt?.trim() || props["aria-label"] || props["aria-labelledby"]);
    const decorative = !hasAccessibleName || props.role === "presentation" || props.role === "none";

    return (
      <span
        {...props}
        className={`${classes} mx-image-fallback`}
        role={props.role ?? (decorative ? undefined : "img")}
        aria-label={props["aria-label"] ?? (decorative ? undefined : alt)}
        aria-hidden={props["aria-hidden"] ?? (decorative ? true : undefined)}
        style={{
          "--mx-image-width": cssDimension(width),
          "--mx-image-height": cssDimension(height),
          ...sx,
          ...style
        } as CSSProperties}
      >
        {initial}
      </span>
    );
  }

  const image = (
    <img
      {...props}
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      width={width}
      height={height}
      crossOrigin={crossOrigin}
      decoding={decoding}
      {...(fetchPriority !== undefined ? { fetchPriority } : null)}
      loading={loading}
      referrerPolicy={referrerPolicy}
      useMap={useMap}
      onLoad={event=>{
        onLoad?.(event);
        if(!placeholder)return;
        const image=event.currentTarget;
        void (typeof image.decode==='function'?image.decode():Promise.resolve()).catch(()=>{}).then(()=>{if(active.current){if(image.naturalWidth&&image.naturalHeight)setNaturalRatio(image.naturalWidth/image.naturalHeight);setReady(true);}});
      }}
      onError={(event) => {
        setFailed(true);
        onError?.(event);
      }}
      className={classes}
      style={{ ...sx, ...style }}
    />
  );
  if(!placeholder)return image;
  const ratio=naturalRatio??(width&&height&&Number(width)>0&&Number(height)>0?Number(width)/Number(height):aspectRatio);
  return <span className="mx-image-frame" data-mx-loading={!ready||undefined}
    style={{...(fluid?{width:'100%'}:width?{width:cssDimension(width)}:{}),aspectRatio:ratio,'--mx-image-placeholder-ratio':ratio} as CSSProperties}>
    {image}<ImagePlaceholder aria-hidden={ready||undefined}/>
  </span>;
}

export function Image(props: ImageProps) {
  // A new resource gets a fresh attempt, including when returning to a previous URL.
  const resource=<ImageResource key={JSON.stringify([props.src, props.srcSet, props.sizes,props.placeholder])} {...props} />;
  return props.placeholder?<ImageFrame>{resource}</ImageFrame>:resource;
}
