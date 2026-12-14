import {createRef} from 'react';
import {act,fireEvent,render,screen} from '@testing-library/react';
import {Drawing,type DrawingHandle} from './Drawing';
const contexts: any[]=[];
beforeEach(()=>{
 contexts.length=0;
 vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockImplementation(()=>{const context={getImageData:vi.fn((_x:number,_y:number,width:number,height:number)=>({data:new Uint8ClampedArray(width*height*4)})),putImageData:vi.fn(),clearRect:vi.fn(),fillRect:vi.fn(),drawImage:vi.fn(),beginPath:vi.fn(),arc:vi.fn(),fill:vi.fn(),moveTo:vi.fn(),lineTo:vi.fn(),stroke:vi.fn()};contexts.push(context);return context as any;});
 vi.spyOn(HTMLCanvasElement.prototype,'toBlob').mockImplementation(callback=>callback(new Blob(['bitmap'],{type:'image/png'})));
});
afterEach(()=>vi.restoreAllMocks());
it('draws with the keyboard, changes tools, and exports a PNG',async()=>{
 const onChange=vi.fn();const ref=createRef<DrawingHandle>();render(<Drawing ref={ref} onChange={onChange}/>);
 const canvas=screen.getByRole('img',{name:'Drawing canvas'});
 fireEvent.keyDown(canvas,{key:' '});fireEvent.keyDown(canvas,{key:'ArrowRight'});fireEvent.keyUp(canvas,{key:' '});
 expect(onChange.mock.calls[onChange.mock.calls.length-1]?.[0].strokes[0].points).toHaveLength(2);
 fireEvent.click(screen.getByRole('button',{name:'Erase'}));fireEvent.keyDown(canvas,{key:' '});fireEvent.keyUp(canvas,{key:' '});
 expect(onChange.mock.calls[onChange.mock.calls.length-1]?.[0].strokes[1].tool).toBe('eraser');
 expect(contexts.some(context=>context.globalCompositeOperation==='destination-out')).toBe(true);
 expect((await ref.current!.toBlob()).type).toBe('image/png');
});
it('preserves the selected background when erasing and disables drawing',()=>{
 const onChange=vi.fn();const view=render(<Drawing onChange={onChange}/>);
 fireEvent.click(screen.getByRole('button',{name:'Drawing background'}));
 fireEvent.change(screen.getByLabelText('Drawing background picker'),{target:{value:'#abcdef'}});
 expect(onChange.mock.calls[onChange.mock.calls.length-1]?.[0].background).toBe('#abcdef');
 view.rerender(<Drawing disabled onChange={onChange}/>);const count=onChange.mock.calls.length;
 fireEvent.keyDown(screen.getByRole('img'),{key:' '});expect(onChange).toHaveBeenCalledTimes(count);
 expect(screen.getByRole('button',{name:'Pencil'})).toBeDisabled();
});
it('loads an existing bitmap before allowing edits and includes it in export',async()=>{
 let loaded!:(event:Event)=>void;
 const image={crossOrigin:'',set onload(callback:any){if(callback)loaded=callback;},set onerror(_:any){},set src(_:string){}};
 vi.stubGlobal('Image',class {constructor(){return image;}});
 try{
  const ref=createRef<DrawingHandle>();render(<Drawing ref={ref} image="blob:original"/>);
  expect(screen.getByRole('button',{name:'Pencil'})).toBeDisabled();
  await expect(ref.current!.toBlob()).rejects.toThrow('original drawing');
  act(()=>loaded(new Event('load')));expect(screen.getByRole('button',{name:'Pencil'})).not.toBeDisabled();
  await ref.current!.toBlob();expect(contexts.some(context=>context.drawImage.mock.calls.some((args:any[])=>args[0]===image))).toBe(true);
 }finally{vi.unstubAllGlobals();}
});
it('clears both new strokes and the imported bitmap while retaining the background',()=>{
 const change=vi.fn();render(<Drawing defaultValue={{background:'#abcdef',strokes:[{tool:'pencil',color:'#000000',size:4,points:[{x:10,y:10}]}]}} onChange={change}/>);
 fireEvent.click(screen.getByRole('button',{name:'Clear all'}));expect(change.mock.calls[0][0]).toEqual({background:'#abcdef',strokes:[],imageCleared:true});
});
it('undoes and redoes strokes and clear-all as separate actions',()=>{
 const change=vi.fn();render(<Drawing onChange={change}/>);const canvas=screen.getByRole('img');
 fireEvent.keyDown(canvas,{key:' '});fireEvent.keyDown(canvas,{key:'ArrowRight'});fireEvent.keyUp(canvas,{key:' '});
 fireEvent.click(screen.getByRole('button',{name:'Clear all'}));expect(change.mock.calls[change.mock.calls.length-1][0].strokes).toHaveLength(0);
 fireEvent.click(screen.getByRole('button',{name:'Undo drawing'}));expect(change.mock.calls[change.mock.calls.length-1][0].strokes).toHaveLength(1);
 fireEvent.click(screen.getByRole('button',{name:'Undo drawing'}));expect(change.mock.calls[change.mock.calls.length-1][0].strokes).toHaveLength(0);
 fireEvent.click(screen.getByRole('button',{name:'Redo drawing'}));expect(change.mock.calls[change.mock.calls.length-1][0].strokes).toHaveLength(1);
});
it('offers the supplied palette before custom colors and selects it for ink',()=>{
 render(<Drawing/>);fireEvent.click(screen.getByRole('button',{name:'Pencil color'}));
 expect(screen.getByRole('group',{name:'Ink presets'})).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'Use #d53e4f'}));expect(screen.queryByRole('group',{name:'Ink presets'})).not.toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'Pencil color'}));expect(screen.getByLabelText('Pencil color picker')).toHaveValue('#d53e4f');
});
it('offers transparency as the final paper preset and exports without painting a background',async()=>{
 const onChange=vi.fn();const ref=createRef<DrawingHandle>();render(<Drawing ref={ref} onChange={onChange}/>);
 fireEvent.click(screen.getByRole('button',{name:'Drawing background'}));
 const transparent=screen.getByRole('button',{name:'Transparent'});
 expect(screen.getByRole('group',{name:'Paper presets'}).lastElementChild).toBe(transparent);
 fireEvent.click(transparent);
 expect(onChange).toHaveBeenLastCalledWith({background:'transparent',strokes:[]});
 expect(screen.getByRole('img',{name:'Drawing canvas'})).toHaveAttribute('data-transparent','true');
 const beforeExport=contexts.length;
 await ref.current!.toBlob();
 expect(contexts[beforeExport].clearRect).toHaveBeenCalled();
 expect(contexts[beforeExport].fillRect).not.toHaveBeenCalled();
 fireEvent.click(screen.getByRole('button',{name:'Pencil color'}));
 expect(screen.queryByRole('button',{name:'Transparent'})).not.toBeInTheDocument();
 expect(screen.queryByRole('button',{name:'Use #e6f598'})).not.toBeInTheDocument();
});
it('selects straight lines and fill from the pencil menu and keeps each operation undoable',()=>{
 const change=vi.fn();render(<Drawing onChange={change}/>);const canvas=screen.getByRole('img');
 fireEvent.click(screen.getByRole('button',{name:'Pencil'}));fireEvent.click(screen.getByRole('menuitem',{name:'Straight line'}));
 fireEvent.keyDown(canvas,{key:' '});fireEvent.keyDown(canvas,{key:'ArrowRight'});fireEvent.keyDown(canvas,{key:'ArrowRight'});fireEvent.keyUp(canvas,{key:' '});
 const last=change.mock.calls[change.mock.calls.length-1][0].strokes[0];expect(last.tool).toBe('line');expect(last.points).toHaveLength(2);
 fireEvent.click(screen.getByRole('button',{name:'Undo drawing'}));expect(change.mock.calls[change.mock.calls.length-1][0].strokes).toHaveLength(0);
 fireEvent.click(screen.getByRole('button',{name:'Straight line'}));fireEvent.click(screen.getByRole('menuitem',{name:'Fill'}));expect(screen.getByRole('button',{name:'Fill'})).toBeInTheDocument();
});

it('draws a circle from the center to the current drag point and undoes it in one step',()=>{
 const change=vi.fn();render(<Drawing onChange={change}/>);
 fireEvent.click(screen.getByRole('button',{name:'Pencil'}));
 fireEvent.click(screen.getByRole('menuitem',{name:'Circle'}));
 const canvas=screen.getByRole('img',{name:'Drawing canvas'});
 vi.spyOn(canvas,'getBoundingClientRect').mockReturnValue({x:0,y:0,left:0,top:0,width:960,height:600,right:960,bottom:600,toJSON:()=>({})});
 canvas.setPointerCapture=vi.fn();
 canvas.hasPointerCapture=vi.fn().mockReturnValue(false);
 fireEvent(canvas,new MouseEvent('pointerdown',{bubbles:true,button:0,clientX:100,clientY:100}));
 fireEvent(canvas,new MouseEvent('pointermove',{bubbles:true,clientX:108,clientY:100}));
 fireEvent(canvas,new MouseEvent('pointerup',{bubbles:true,clientX:112,clientY:105}));
 expect(change).toHaveBeenLastCalledWith({background:'#ffffff',strokes:[{
  tool:'circle',color:'#343140',size:4,points:[{x:100,y:100},{x:112,y:105}],
 }]});
 expect(contexts.some(context=>context.arc.mock.calls.some((call:number[])=>call[0]===100&&call[1]===100&&call[2]===13))).toBe(true);
 fireEvent.click(screen.getByRole('button',{name:'Undo drawing'}));
 expect(change).toHaveBeenLastCalledWith({background:'#ffffff',strokes:[]});
});
it('fills a region as a single undoable operation',()=>{
 const change=vi.fn();render(<Drawing width={32} height={32} onChange={change}/>);
 fireEvent.click(screen.getByRole('button',{name:'Pencil'}));fireEvent.click(screen.getByRole('menuitem',{name:'Fill'}));
 fireEvent.keyDown(screen.getByRole('img'),{key:' '});fireEvent.keyUp(screen.getByRole('img'),{key:' '});
 expect(change.mock.calls[change.mock.calls.length-1][0].strokes[0].tool).toBe('fill');expect(contexts.some(context=>context.putImageData.mock.calls.length)).toBe(true);
 fireEvent.click(screen.getByRole('button',{name:'Undo drawing'}));expect(change.mock.calls[change.mock.calls.length-1][0].strokes).toHaveLength(0);
});
it('keeps custom drafts while picking and closes the palette on native confirmation',()=>{
 render(<Drawing/>);fireEvent.click(screen.getByRole('button',{name:'Pencil color'}));
 fireEvent.input(screen.getByLabelText('Pencil color picker'),{target:{value:'#123456'}});
 expect(screen.getByRole('group',{name:'Ink presets'})).toBeInTheDocument();
 fireEvent.change(screen.getByLabelText('Pencil color picker'),{target:{value:'#234567'}});
 expect(screen.queryByRole('group',{name:'Ink presets'})).not.toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'Pencil color'}));expect(screen.getByLabelText('Pencil color picker')).toHaveValue('#234567');
 fireEvent.click(screen.getByRole('button',{name:'Use #d53e4f'}));
 fireEvent.click(screen.getByRole('button',{name:'Pencil color'}));expect(screen.getByLabelText('Pencil color picker')).toHaveValue('#234567');
 fireEvent.click(screen.getByRole('button',{name:'Apply'}));expect(screen.queryByRole('group',{name:'Ink presets'})).not.toBeInTheDocument();
});
it('restores the last applied custom ink color in a new editor',()=>{
 const inkStorageKey='test.doodle.ink';
 try{
  const first=render(<Drawing inkStorageKey={inkStorageKey}/>);
  fireEvent.click(screen.getByRole('button',{name:'Pencil color'}));
  fireEvent.input(screen.getByLabelText('Pencil color picker'),{target:{value:'#123456'}});
  fireEvent.click(screen.getByRole('button',{name:'Apply'}));
  first.unmount();
  render(<Drawing inkStorageKey={inkStorageKey}/>);
  fireEvent.click(screen.getByRole('button',{name:'Pencil color'}));
  expect(screen.getByLabelText('Pencil color picker')).toHaveValue('#123456');
 }finally{localStorage.removeItem(inkStorageKey);}
});
it('applies a custom paper color once after live changes',()=>{
 const change=vi.fn();render(<Drawing onChange={change}/>);
 fireEvent.click(screen.getByRole('button',{name:'Drawing background'}));
 fireEvent.input(screen.getByLabelText('Drawing background picker'),{target:{value:'#123456'}});
 expect(change).not.toHaveBeenCalled();
 fireEvent.click(screen.getByRole('button',{name:'Apply'}));expect(change).toHaveBeenCalledOnce();
 expect(change.mock.calls[0][0].background).toBe('#123456');
 expect(screen.queryByRole('group',{name:'Paper presets'})).not.toBeInTheDocument();
});
it('samples ink without changing artwork or undo history, then returns to freehand',()=>{
 const change=vi.fn();render(<Drawing onChange={change}/>);
 fireEvent.click(screen.getByRole('button',{name:'Pencil'}));
 expect(screen.queryByRole('menuitem',{name:'Pick color'})).not.toBeInTheDocument();
 fireEvent.click(screen.getByRole('menuitem',{name:'Freehand'}));
 const picker=screen.getByRole('button',{name:'Pick color'});
 fireEvent.click(picker);
 expect(picker).toHaveAttribute('aria-pressed','true');
 const sample=vi.fn().mockReturnValue({data:new Uint8ClampedArray([18,52,86,255])});
 vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValueOnce({getImageData:sample} as any);
 fireEvent.keyDown(screen.getByRole('img'),{key:' '});fireEvent.keyUp(screen.getByRole('img'),{key:' '});
 expect(sample).toHaveBeenCalledWith(480,300,1,1);expect(change).not.toHaveBeenCalled();
 expect(picker).toHaveAttribute('aria-pressed','false');
 expect(screen.getByRole('button',{name:'Undo drawing'})).toBeDisabled();expect(screen.getByRole('button',{name:'Pencil'})).toBeInTheDocument();
 fireEvent.keyDown(screen.getByRole('img'),{key:' '});fireEvent.keyUp(screen.getByRole('img'),{key:' '});
 expect(change.mock.calls[change.mock.calls.length-1]?.[0].strokes[0].color).toBe('#123456');
});
it('clamps pointer sampling at canvas edges without drawing a stroke',()=>{
 const change=vi.fn();render(<Drawing width={100} height={100} onChange={change}/>);
 const canvas=screen.getByRole('img');vi.spyOn(canvas,'getBoundingClientRect').mockReturnValue({x:0,y:0,left:0,top:0,width:100,height:100,right:100,bottom:100,toJSON:()=>({})});
 fireEvent.click(screen.getByRole('button',{name:'Pick color'}));
 const sample=vi.fn().mockReturnValue({data:new Uint8ClampedArray([255,128,0,255])});
 vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValueOnce({getImageData:sample} as any);
 fireEvent(canvas,new MouseEvent('pointerdown',{bubbles:true,button:0,clientX:100,clientY:100}));
 expect(sample).toHaveBeenCalledWith(99,99,1,1);expect(change).not.toHaveBeenCalled();
});
it('handles a blocked canvas sample without losing artwork',()=>{
 const change=vi.fn();render(<Drawing onChange={change}/>);
 fireEvent.click(screen.getByRole('button',{name:'Pick color'}));
 vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValueOnce({getImageData:()=>{throw new DOMException('Blocked','SecurityError');}} as any);
 fireEvent.keyDown(screen.getByRole('img'),{key:' '});
 expect(screen.getByRole('status')).toHaveTextContent('Could not sample');expect(change).not.toHaveBeenCalled();
});
