import {floodFill} from './floodFill';
it('fills a connected area without crossing a boundary or making untouched paper opaque',()=>{
 const data=new Uint8ClampedArray(5*3*4);for(let y=0;y<3;y++){const offset=(y*5+2)*4;data[offset+3]=255;}
 floodFill(data,5,3,0,1,'#d53e4f','#ffffff');
 expect(Array.from(data.slice(0,4))).toEqual([213,62,79,255]);expect(data[(1*5+2)*4]).toBe(0);expect(data[(1*5+4)*4+3]).toBe(0);
});
it('does nothing when the region already has the requested visible color',()=>{const data=new Uint8ClampedArray(16);floodFill(data,2,2,1,1,'#ffffff','#ffffff');expect(Array.from(data)).toEqual(Array(16).fill(0));});
