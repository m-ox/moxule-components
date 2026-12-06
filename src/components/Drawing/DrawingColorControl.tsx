import {useId,useState} from 'react';
import {Button} from '../Button/Button';
import {Popover} from '../Popover/Popover';
import {ColorPicker} from '../ColorPicker/ColorPicker';
export function DrawingChevron(){return <svg className="mx-drawing-chevron" aria-hidden="true" width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m1 1 4 4 4-4"/></svg>;}
export const drawingColors=['#d53e4f','#f46d43','#fdae61','#fee08b','#e6f598','#abdda4','#66c2a5','#3288bd','#343140','#ffffff'];
export function DrawingColorControl({label,name,value,disabled,colors=drawingColors,onChange}:{label:string;name:string;value:string;disabled:boolean;colors?:readonly string[];onChange:(color:string)=>void}){
 const customId=useId();
 const [open,setOpen]=useState(false);
 const [custom,setCustom]=useState<string>();
 const customValue=custom??value;
 function apply(color=customValue){setCustom(color);onChange(color);setOpen(false);}
 return <Popover className="mx-drawing-color-panel" label={`${label} colors`} open={open} onOpenChange={setOpen} trigger={<Button size="sm" variant="ghost" aria-label={name} disabled={disabled}><span className="mx-drawing-color-dot" style={{background:value}}/>{label}<DrawingChevron/></Button>}>
 <div className="mx-drawing-palette" role="group" aria-label={`${label} presets`}>{colors.map(color=><button key={color} type="button" aria-label={`Use ${color}`} aria-pressed={color.toLowerCase()===value.toLowerCase()} style={{background:color}} onClick={()=>{onChange(color);setOpen(false);}}>{color.toLowerCase()===value.toLowerCase()?'✓':null}</button>)}</div>
 <div className="mx-drawing-custom-color"><ColorPicker id={customId} label={name} showHexInput={false} value={customValue} onChange={setCustom} onCommit={apply} disabled={disabled}/><label htmlFor={customId}>Custom</label><Button size="sm" disabled={disabled} onClick={()=>apply()}>Apply</Button></div>
 </Popover>;
}
