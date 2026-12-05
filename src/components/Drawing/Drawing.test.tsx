import {createRef} from 'react';
import {act,fireEvent,render,screen} from '@testing-library/react';
import {Drawing,type DrawingHandle} from './Drawing';
const contexts: any[]=[];
beforeEach(()=>{
 contexts.length=0;
 vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockImplementation(()=>{const context={clearRect:vi.fn(),fillRect:vi.fn(),drawImage:vi.fn(),beginPath:vi.fn(),arc:vi.fn(),fill:vi.fn(),moveTo:vi.fn(),lineTo:vi.fn(),stroke:vi.fn()};contexts.push(context);return context as any;});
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
it('lets users switch to scrolling without adding strokes, then resume drawing',()=>{
 const onChange=vi.fn();render(<Drawing onChange={onChange}/>);
 fireEvent.click(screen.getByRole('button',{name:'Scroll canvas'}));
 const canvas=screen.getByRole('img',{name:'Drawing canvas'});
 expect(canvas).toHaveAttribute('data-panning','true');
 fireEvent.keyDown(canvas,{key:' '});expect(onChange).not.toHaveBeenCalled();
 fireEvent.click(screen.getByRole('button',{name:'Pencil'}));
 expect(canvas).not.toHaveAttribute('data-panning');
 fireEvent.keyDown(canvas,{key:' '});fireEvent.keyUp(canvas,{key:' '});expect(onChange).toHaveBeenCalledOnce();
});
