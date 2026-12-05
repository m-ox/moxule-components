import type {CSSProperties,HTMLAttributes} from 'react';
export interface ImagePlaceholderProps extends HTMLAttributes<HTMLSpanElement> {
 label?:string;
 aspectRatio?:number;
}
/** Use while an image source is being fetched or decrypted outside Image. */
export function ImagePlaceholder({label='Loading image',aspectRatio,className,style,...props}:ImagePlaceholderProps){
 return <span {...props} className={['mx-image-placeholder',className].filter(Boolean).join(' ')} role="status" aria-label={label}
  style={{...(aspectRatio&&aspectRatio>0?{aspectRatio}:{}),...style} as CSSProperties}/>;
}
