import {floodFill} from './floodFill';
it('fills transparent paper with black while treating an opaque black stroke as a boundary',()=>{
 const data=new Uint8ClampedArray(12);
 data[7]=255;
 floodFill(data,3,1,0,0,'#000000','transparent');
 expect(Array.from(data)).toEqual([0,0,0,255,0,0,0,255,0,0,0,0]);
});
it('fills a connected area without crossing a boundary or making untouched paper opaque',()=>{
 const data=new Uint8ClampedArray(5*3*4);for(let y=0;y<3;y++){const offset=(y*5+2)*4;data[offset+3]=255;}
 floodFill(data,5,3,0,1,'#d53e4f','#ffffff');
 expect(Array.from(data.slice(0,4))).toEqual([213,62,79,255]);expect(data[(1*5+2)*4]).toBe(0);expect(data[(1*5+4)*4+3]).toBe(0);
});
it('does nothing when the region already has the requested visible color',()=>{const data=new Uint8ClampedArray(16);floodFill(data,2,2,1,1,'#ffffff','#ffffff');expect(Array.from(data)).toEqual(Array(16).fill(0));});
it('replaces the paper under a translucent boundary without leaking across it',()=>{
 const data=new Uint8ClampedArray(5*4);
 data.set([0,0,0,128],4);data.set([0,0,0,255],8);
 floodFill(data,5,1,0,0,'#ff0000','#ffffff');
 expect(Array.from(data.slice(4,8))).toEqual([127,0,0,255]);
 expect(Array.from(data.slice(8,12))).toEqual([0,0,0,255]);expect(data[4*4+3]).toBe(0);
});
it('recolors the old-paper fringe in a flattened bitmap and keeps the solid boundary',()=>{
 const data=new Uint8ClampedArray([255,255,255,255,128,128,128,255,0,0,0,255,255,255,255,255]);
 floodFill(data,4,1,0,0,'#ff0000','#ffffff');
 expect(Array.from(data.slice(4,8))).toEqual([128,0,0,255]);
 expect(Array.from(data.slice(8,12))).toEqual([0,0,0,255]);expect(Array.from(data.slice(12))).toEqual([255,255,255,255]);
});
