/** Fill one connected visible region while leaving untouched ink transparent. */
export function floodFill(data:Uint8ClampedArray,width:number,height:number,x:number,y:number,color:string,background:string){
 const rgb=(hex:string)=>{const value=hex.replace('#','');const full=value.length===3?value.split('').map(c=>c+c).join(''):value;return [0,2,4].map(offset=>parseInt(full.slice(offset,offset+2),16));};
 const transparent=background==='transparent';
 const fill=rgb(color),paper=transparent?[0,0,0]:rgb(background);if([...fill,...paper].some(value=>!Number.isFinite(value)))return;
 x=Math.max(0,Math.min(width-1,Math.floor(x)));y=Math.max(0,Math.min(height-1,Math.floor(y)));
 const visible=(index:number)=>{const alpha=data[index+3]/255;return [0,1,2].map(channel=>Math.round(data[index+channel]*alpha+paper[channel]*(1-alpha)));};
 const start=y*width+x,target=visible(start*4);const targetAlpha=data[start*4+3];
 if((!transparent||targetAlpha===255)&&target.every((value,index)=>value===fill[index]))return;
 const visited=new Uint8Array(width*height),queue=new Uint32Array(width*height);let head=0,tail=1;queue[0]=start;visited[start]=1;
 const matches=(offset:number)=>{if(transparent&&Math.abs(data[offset+3]-targetAlpha)>12)return false;const alpha=data[offset+3]/255;for(let channel=0;channel<3;channel++)if(Math.abs(Math.round(data[offset+channel]*alpha+paper[channel]*(1-alpha))-target[channel])>12)return false;return true;};
 const enqueue=(pixel:number)=>{if(!visited[pixel]){visited[pixel]=1;queue[tail++]=pixel;}};
 while(head<tail){const pixel=queue[head++],offset=pixel*4;if(!matches(offset))continue;
  visited[pixel]=2;
  data[offset]=fill[0];data[offset+1]=fill[1];data[offset+2]=fill[2];data[offset+3]=255;
  const column=pixel%width;
  if(column)enqueue(pixel-1);if(column<width-1)enqueue(pixel+1);if(pixel>=width)enqueue(pixel-width);if(pixel<width*(height-1))enqueue(pixel+width);
 }
 // Blend the one-pixel fringe without letting the flood cross the boundary.
 // Semi-transparent ink retains its coverage; flattened images estimate it
 // from a stronger neighboring boundary color.
 for(let item=0;item<tail;item++){
  const pixel=queue[item];if(visited[pixel]!==1)continue;
  const column=pixel%width,row=Math.floor(pixel/width);
  if(!((column>0&&visited[pixel-1]===2)||(column<width-1&&visited[pixel+1]===2)||(row>0&&visited[pixel-width]===2)||(row<height-1&&visited[pixel+width]===2)))continue;
  const offset=pixel*4,alpha=data[offset+3]/255;
  let result:number[]|undefined;
  if(alpha<1&&(transparent?targetAlpha===0:target.every((channel,index)=>channel===paper[index]))){
   result=[0,1,2].map(channel=>data[offset+channel]*alpha+fill[channel]*(1-alpha));
  }else if(!transparent){
   const original=visible(offset),delta=original.map((channel,index)=>channel-target[index]);
   const distance=delta.reduce((sum,channel)=>sum+channel*channel,0);
   let strongest=distance,boundary:number[]|undefined;
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    const nx=column+dx,ny=row+dy;if(nx<0||ny<0||nx>=width||ny>=height)continue;
    const neighbor=ny*width+nx;if(visited[neighbor]>=2)continue;
    const color=visible(neighbor*4),difference=color.reduce((sum,channel,index)=>sum+(channel-target[index])**2,0);
    if(difference>strongest){strongest=difference;boundary=color;}
   }
   if(boundary&&strongest>distance*1.25){
    const vector=boundary.map((channel,index)=>channel-target[index]);
    const coverage=Math.max(0,Math.min(1,delta.reduce((sum,channel,index)=>sum+channel*vector[index],0)/strongest));
    const error=delta.reduce((sum,channel,index)=>sum+(channel-coverage*vector[index])**2,0);
    if(error<3*16**2)result=boundary.map((channel,index)=>channel*coverage+fill[index]*(1-coverage));
   }
  }
  if(result){for(let channel=0;channel<3;channel++)data[offset+channel]=Math.round(result[channel]);data[offset+3]=255;visited[pixel]=3;}
 }

}
