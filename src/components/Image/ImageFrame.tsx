import {forwardRef,useLayoutEffect,useRef,type HTMLAttributes} from 'react';
export interface ImageFrameProps extends HTMLAttributes<HTMLSpanElement> {
 /** Disable resizing for images filling a fixed cell or canvas. */
 animate?:boolean;
}
/** Keeps a loading surface mounted while its contents change size. */
export const ImageFrame=forwardRef<HTMLSpanElement,ImageFrameProps>(function ImageFrame({children,animate=true,className,...props},ref){
 const frame=useRef<HTMLSpanElement|null>(null),content=useRef<HTMLSpanElement>(null),last=useRef(0),scheduled=useRef(0),timer=useRef<ReturnType<typeof setTimeout>>();
 const release=()=>{const node=frame.current;if(node){node.style.removeProperty('height');node.removeAttribute('data-mx-resizing');}clearTimeout(timer.current);};
 useLayoutEffect(()=>{
  const node=frame.current,inner=content.current;if(!node||!inner||!animate)return;
  const measure=()=>{
   const height=inner.getBoundingClientRect().height;if(!height)return;
   const previous=last.current;last.current=height;
   if(!previous||Math.abs(previous-height)<1)return;
   cancelAnimationFrame(scheduled.current);clearTimeout(timer.current);
   if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){release();return;}
   const from=node.hasAttribute('data-mx-resizing')?node.getBoundingClientRect().height:previous;
   node.style.height=`${from}px`;node.setAttribute('data-mx-resizing','true');
   // Commit the previous size before moving to the new measured content height.
   node.getBoundingClientRect();
   scheduled.current=requestAnimationFrame(()=>{node.style.height=`${height}px`;timer.current=setTimeout(release,280);});
  };
  measure();const observer=typeof ResizeObserver==='undefined'?undefined:new ResizeObserver(measure);observer?.observe(inner);
  window.addEventListener('resize',measure);
  return()=>{observer?.disconnect();window.removeEventListener('resize',measure);};
 },[children,animate]);
 useLayoutEffect(()=>()=>{cancelAnimationFrame(scheduled.current);clearTimeout(timer.current);},[]);
 return <span {...props} ref={node=>{frame.current=node;if(typeof ref==='function')ref(node);else if(ref)ref.current=node;}}
  className={['mx-image-resize-frame',className].filter(Boolean).join(' ')} data-mx-fixed={!animate||undefined}
  onTransitionEnd={event=>{props.onTransitionEnd?.(event);if(event.target===event.currentTarget&&event.propertyName==='height')release();}}>
  <span ref={content} className="mx-image-resize-content">{children}</span>
 </span>;
});
