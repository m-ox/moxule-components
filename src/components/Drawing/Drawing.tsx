import {forwardRef,useEffect,useId,useImperativeHandle,useRef,useState,type HTMLAttributes} from 'react';
import {Button} from '../Button/Button';
import {DrawingColorControl,DrawingChevron} from './DrawingColorControl';
import {DropdownMenu} from '../DropdownMenu/DropdownMenu';
import {floodFill} from './floodFill';
import {Slider} from '../Slider/Slider';

export interface DrawingPoint {x:number;y:number;}
export interface DrawingStroke {tool:'pencil'|'eraser'|'line'|'circle'|'fill';color:string;size:number;points:readonly DrawingPoint[];}
export interface DrawingValue {background:string;strokes:readonly DrawingStroke[];imageCleared?:boolean;}
export interface DrawingHandle {toBlob:()=>Promise<Blob>;}
export interface DrawingProps extends Omit<HTMLAttributes<HTMLDivElement>,'children'|'onChange'|'defaultValue'> {
 value?:DrawingValue;defaultValue?:DrawingValue;onChange?:(value:DrawingValue)=>void;
 width?:number;height?:number;disabled?:boolean;
 /** Existing bitmap to draw over; remote sources must permit canvas use. */
 image?:string;
 colorPresets?:readonly string[];
 /** Browser storage key for the last applied ink color. */
 inkStorageKey?:string;
}
const empty=():DrawingValue=>({background:'#ffffff',strokes:[]});

/** Paint strokes on a transparent layer so erasing reveals the current background. */
export function paintDrawing(canvas:HTMLCanvasElement,value:DrawingValue,image?:CanvasImageSource) {
 const context=canvas.getContext('2d');if(!context)return;
 const layer=document.createElement('canvas');layer.width=canvas.width;layer.height=canvas.height;
 const ink=layer.getContext('2d');if(!ink)return;
 if(image&&!value.imageCleared)ink.drawImage(image,0,0,canvas.width,canvas.height);
 for(const stroke of value.strokes){
  if(!stroke.points.length)continue;
  if(stroke.tool==='fill'){const pixels=ink.getImageData(0,0,canvas.width,canvas.height);floodFill(pixels.data,canvas.width,canvas.height,stroke.points[0].x,stroke.points[0].y,stroke.color,value.background);ink.putImageData(pixels,0,0);continue;}
  ink.globalCompositeOperation=stroke.tool==='eraser'?'destination-out':'source-over';
  ink.strokeStyle=stroke.color;ink.fillStyle=stroke.color;ink.lineWidth=stroke.size;ink.lineCap='round';ink.lineJoin='round';
  const first=stroke.points[0];
  if(stroke.tool==='circle'){
   const edge=stroke.points[stroke.points.length-1];
   const radius=Math.hypot(edge.x-first.x,edge.y-first.y);
   if(radius>0){ink.beginPath();ink.arc(first.x,first.y,radius,0,2*Math.PI);ink.stroke();}
   continue;
  }
  if(stroke.points.length===1){ink.beginPath();ink.arc(first.x,first.y,stroke.size/2,0,2*Math.PI);ink.fill();}
  else{ink.beginPath();ink.moveTo(first.x,first.y);for(const point of stroke.points.slice(1))ink.lineTo(point.x,point.y);ink.stroke();}
 }
 context.clearRect(0,0,canvas.width,canvas.height);
 if(value.background!=='transparent'){
  context.fillStyle=value.background;
  context.fillRect(0,0,canvas.width,canvas.height);
 }
 context.drawImage(layer,0,0);
}
export const Drawing=forwardRef<DrawingHandle,DrawingProps>(function Drawing({value,defaultValue,width=960,height=600,disabled=false,image,colorPresets,inkStorageKey,onChange,className,...props},ref){
 const [local,setLocal]=useState(defaultValue??empty);
 const current=value??local;
 const [past,setPast]=useState<DrawingValue[]>([]);const [future,setFuture]=useState<DrawingValue[]>([]);
 const [tool,setTool]=useState<DrawingStroke['tool']|'picker'>('pencil');const [size,setSize]=useState(4);
 const [color,setColor]=useState(()=>{
  if(inkStorageKey){
   try{
    const saved=localStorage.getItem(inkStorageKey);
    if(saved&&/^#[0-9a-f]{6}$/i.test(saved))return saved;
   }catch{/* Drawing is available when browser storage is blocked. */}
  }
  return '#343140';
 });
 function applyInk(next:string){
  setColor(next);
  if(inkStorageKey){
   try{localStorage.setItem(inkStorageKey,next);}
   catch{/* Keep the color active in the current editor. */}
  }
 }
 const canvas=useRef<HTMLCanvasElement>(null);const draft=useRef<DrawingValue>(current);draft.current=current;
 const active=useRef<number|'keyboard'|null>(null);const cursor=useRef<DrawingPoint>({x:width/2,y:height/2});
 const help=useId();
 const [pickError,setPickError]=useState('');
 const [raster,setRaster]=useState<{source:string;image?:HTMLImageElement;failed?:boolean}>();
 const imageReady=current.imageCleared || !image || (raster?.source===image && Boolean(raster.image));
 const blocked=disabled||!imageReady;
 const bitmap=useRef<HTMLImageElement>();bitmap.current=image&&raster?.source===image?raster.image:undefined;
 const ready=useRef(imageReady);ready.current=imageReady;
 useEffect(()=>{
  if(!image)return;
  let active=true;const element=new Image();element.crossOrigin='anonymous';
  element.onload=()=>{if(active)setRaster({source:image,image:element});};
  element.onerror=()=>{if(active)setRaster({source:image,failed:true});};
  element.src=image;return()=>{active=false;element.onload=null;element.onerror=null;};
 },[image]);
 const w=Math.max(32,Math.min(4096,Math.round(width))),h=Math.max(32,Math.min(4096,Math.round(height)));
 const change=(next:DrawingValue)=>{draft.current=next;if(value===undefined)setLocal(next);onChange?.(next);};
 useEffect(()=>{if(canvas.current)paintDrawing(canvas.current,current,bitmap.current);},[current,w,h,raster,image]);
 useEffect(()=>{if(disabled)active.current=null;},[disabled]);
 useImperativeHandle(ref,()=>({toBlob:()=>new Promise((resolve,reject)=>{
  if(!canvas.current){reject(new Error('Drawing is unavailable.'));return;}
  if(!ready.current){reject(new Error('Wait for the original drawing to load before saving.'));return;}
  paintDrawing(canvas.current,draft.current,bitmap.current);
  canvas.current.toBlob(blob=>blob?resolve(blob):reject(new Error('Drawing could not be exported.')),'image/png');
 })}),[]);
 function checkpoint(){const before=draft.current;setPast(previous=>[...previous,before].slice(-50));setFuture([]);}
 function pick(point:DrawingPoint){
  try{const context=canvas.current?.getContext('2d');if(!context)throw new Error();
   const pixel=context.getImageData(Math.max(0,Math.min(w-1,Math.floor(point.x))),Math.max(0,Math.min(h-1,Math.floor(point.y))),1,1).data;
   applyInk('#'+Array.from(pixel.slice(0,3),channel=>channel.toString(16).padStart(2,'0')).join(''));setPickError('');setTool('pencil');
  }catch{setPickError('Could not sample this image. Choose an ink color instead.');}
 }
 function begin(point:DrawingPoint){if(tool==='picker')return;checkpoint();change({...draft.current,strokes:[...draft.current.strokes,{tool,color,size,points:[point]}]});}
 function move(point:DrawingPoint){const strokes=[...draft.current.strokes];const last=strokes[strokes.length-1];if(!last||last.tool==='fill')return;strokes[strokes.length-1]={...last,points:last.tool==='line'||last.tool==='circle'?[last.points[0],point]:[...last.points,point]};change({...draft.current,strokes});}
 function position(event:React.PointerEvent<HTMLCanvasElement>){const rect=event.currentTarget.getBoundingClientRect();return {x:Math.max(0,Math.min(w,(event.clientX-rect.left)*w/rect.width)),y:Math.max(0,Math.min(h,(event.clientY-rect.top)*h/rect.height))};}
 const pencil=<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m4 16-1 5 5-1L21 7l-4-4Z M14 6l4 4"/></svg>;
 const eraser=<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m4 13 9-10 8 7-9 11H8l-5-5Z M8 9l8 7 M12 21h9"/></svg>;
 return <div {...props} className={['mx-drawing',className].filter(Boolean).join(' ')}>
  <canvas ref={canvas} width={w} height={h} className="mx-drawing-canvas" data-transparent={current.background==='transparent'||undefined} role="img" aria-label="Drawing canvas" aria-describedby={help} aria-disabled={blocked||undefined} tabIndex={blocked?-1:0}
   onPointerDown={event=>{if(blocked||event.button!==0||active.current!==null)return;event.preventDefault();event.currentTarget.focus({preventScroll:true});if(tool==='picker'){cursor.current=position(event);pick(cursor.current);return;}event.currentTarget.setPointerCapture(event.pointerId);active.current=event.pointerId;cursor.current=position(event);begin(cursor.current);}}
   onPointerMove={event=>{if(active.current!==event.pointerId||blocked)return;cursor.current=position(event);move(cursor.current);}}
   onPointerUp={event=>{if(active.current===event.pointerId){cursor.current=position(event);move(cursor.current);active.current=null;if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);}}}
   onPointerCancel={()=>{active.current=null;}} onLostPointerCapture={()=>{active.current=null;}} onBlur={()=>{active.current=null;}}
   onKeyDown={event=>{if(blocked)return;const delta=event.shiftKey?20:4;const directions:Record<string,[number,number]>={ArrowLeft:[-delta,0],ArrowRight:[delta,0],ArrowUp:[0,-delta],ArrowDown:[0,delta]};
    if(event.key===' '){event.preventDefault();if(tool==='picker'){pick(cursor.current);return;}if(active.current===null){active.current='keyboard';begin(cursor.current);}return;}
    if(!directions[event.key])return;event.preventDefault();const [dx,dy]=directions[event.key];cursor.current={x:Math.max(0,Math.min(w,cursor.current.x+dx)),y:Math.max(0,Math.min(h,cursor.current.y+dy))};if(active.current==='keyboard')move(cursor.current);
   }} onKeyUp={event=>{if(event.key===' '){event.preventDefault();active.current=null;}}}/>
  <span id={help} className="mx-drawing-help">Draw with a mouse, touch, or pen. Keyboard: arrows move; hold Space to draw; Shift moves faster.</span>
  {image && !imageReady && <span className="mx-drawing-image-status" role={raster?.source===image && raster.failed?'alert':'status'}>{raster?.source===image && raster.failed?'Original drawing couldn’t load. Reopen the note to retry.':'Loading drawing…'}</span>}
  {pickError&&<span className="mx-drawing-image-status" role="status">{pickError}</span>}
  <div className="mx-drawing-toolbar" role="group" aria-label="Drawing tools">
   <div className="mx-drawing-tools"><Button size="sm" variant="ghost" aria-label="Undo drawing" title="Undo" disabled={blocked||!past.length} onClick={()=>{const previous=past[past.length-1];if(!previous)return;const before=draft.current;setFuture(items=>[before,...items]);setPast(items=>items.slice(0,-1));change(previous);}}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 10V4m0 6h6M4 10a8 8 0 1 1 0 7"/></svg></Button><Button size="sm" variant="ghost" aria-label="Redo drawing" title="Redo" disabled={blocked||!future.length} onClick={()=>{const next=future[0];if(!next)return;const before=draft.current;setPast(items=>[...items,before]);setFuture(items=>items.slice(1));change(next);}}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M20 10V4m0 6h-6M20 10a8 8 0 1 0 0 7"/></svg></Button><DropdownMenu label="Drawing tool" trigger={<Button size="sm" variant={['pencil','line','circle','fill'].includes(tool)?'secondary':'ghost'} className="mx-drawing-pencil-menu" aria-label={tool==='line'?'Straight line':tool==='circle'?'Circle':tool==='fill'?'Fill':'Pencil'} title="Choose Freehand, Straight line, Circle, or Fill" disabled={blocked}>{tool==='fill'?<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m4 10 8-8 9 9-8 8-9-9Zm0 0h17M7 3l6 6M3 19c-3 4 3 4 0 0Z"/></svg>:tool==='circle'?<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="12" cy="12" r="8"/></svg>:tool==='line'?<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m4 20 16-16"/></svg>:pencil}<DrawingChevron/></Button>} items={[{id:'pencil',label:'Freehand',onSelect:()=>setTool('pencil')},{id:'line',label:'Straight line',onSelect:()=>setTool('line')},{id:'circle',label:'Circle',onSelect:()=>setTool('circle')},{id:'fill',label:'Fill',onSelect:()=>setTool('fill')}]}/><Button size="sm" variant={tool==='eraser'?'secondary':'ghost'} aria-label="Erase" title="Erase" aria-pressed={tool==='eraser'} disabled={blocked} onClick={()=>setTool('eraser')}>{eraser}</Button>
    <Button size="sm" variant={tool==='picker'?'secondary':'ghost'} aria-label="Pick color" title="Pick color from canvas" aria-pressed={tool==='picker'} disabled={blocked} onClick={()=>{setPickError('');setTool('picker');}}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m14 4 6 6M8 10l6 6M3 21l4-1L20 7a2.8 2.8 0 0 0-4-4L3 16v5Z"/></svg></Button>
    <Button size="sm" variant="ghost" aria-label="Clear all" title="Clear all" disabled={blocked} onClick={()=>{checkpoint();change({...draft.current,strokes:[],imageCleared:true});}}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7"/></svg></Button></div>
   <Slider label="Size" min={1} max={40} value={size} onChange={setSize} disabled={blocked} formatValue={value=>`${value}px`}/>
   <DrawingColorControl label="Ink" name="Pencil color" value={color} onChange={applyInk} disabled={blocked} colors={colorPresets}/>
   <DrawingColorControl label="Paper" name="Drawing background" allowTransparent value={current.background} disabled={blocked} colors={colorPresets} onChange={background=>{checkpoint();change({...draft.current,background});}}/>
  </div>
 </div>;
});
