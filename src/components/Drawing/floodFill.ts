/** Fill one connected visible region while leaving untouched ink transparent. */
export function floodFill(data:Uint8ClampedArray,width:number,height:number,x:number,y:number,color:string,background:string){
 const rgb=(hex:string)=>{const value=hex.replace('#','');const full=value.length===3?value.split('').map(c=>c+c).join(''):value;return [0,2,4].map(offset=>parseInt(full.slice(offset,offset+2),16));};
 const fill=rgb(color),paper=rgb(background);if([...fill,...paper].some(value=>!Number.isFinite(value)))return;
 x=Math.max(0,Math.min(width-1,Math.floor(x)));y=Math.max(0,Math.min(height-1,Math.floor(y)));
 const visible=(index:number)=>{const alpha=data[index+3]/255;return [0,1,2].map(channel=>Math.round(data[index+channel]*alpha+paper[channel]*(1-alpha)));};
 const start=y*width+x,target=visible(start*4);if(target.every((value,index)=>value===fill[index]))return;
 const visited=new Uint8Array(width*height),queue=new Uint32Array(width*height);let head=0,tail=1;queue[0]=start;visited[start]=1;
 const matches=(offset:number)=>{const alpha=data[offset+3]/255;for(let channel=0;channel<3;channel++)if(Math.abs(Math.round(data[offset+channel]*alpha+paper[channel]*(1-alpha))-target[channel])>12)return false;return true;};
 const enqueue=(pixel:number)=>{if(!visited[pixel]){visited[pixel]=1;queue[tail++]=pixel;}};
 while(head<tail){const pixel=queue[head++],offset=pixel*4;if(!matches(offset))continue;
  data[offset]=fill[0];data[offset+1]=fill[1];data[offset+2]=fill[2];data[offset+3]=255;
  const column=pixel%width;
  if(column)enqueue(pixel-1);if(column<width-1)enqueue(pixel+1);if(pixel>=width)enqueue(pixel-width);if(pixel<width*(height-1))enqueue(pixel+width);
 }
}
