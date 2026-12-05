/** Decode a fetched resource before presenting it; keeps browser concerns reusable. */
export async function decodeImage(src:string):Promise<HTMLImageElement>{
 const image=new window.Image();image.decoding='async';
 if(typeof image.decode==='function'){
  image.src=src;await image.decode();
 }else{
  await new Promise<void>((resolve,reject)=>{image.onload=()=>resolve();image.onerror=()=>reject(new Error('Image could not be decoded.'));image.src=src;});
 }
 if(!image.naturalWidth||!image.naturalHeight)throw new Error('Image could not be decoded.');
 return image;
}
