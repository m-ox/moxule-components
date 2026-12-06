import {useRef,useState} from 'react';
import {Button,Card,Drawing,Header,type DrawingHandle} from '../../../index';
export function DrawingExample(){
 const drawing=useRef<DrawingHandle>(null);const [error,setError]=useState('');
 async function download(){try{const blob=await drawing.current!.toBlob();const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='drawing.png';link.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);}catch{setError('Drawing could not be exported.');}}
 return <Card><Header variant="h2">Drawing</Header><p>Open the pencil menu for freehand, straight lines, or fill. Ink and Paper offer color presets before the custom picker.</p><Drawing ref={drawing}/><Button onClick={()=>void download()}>Download PNG</Button>{error&&<p role="alert">{error}</p>}</Card>;
}
