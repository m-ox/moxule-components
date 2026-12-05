/** Corner radii in CSS pixels; circles and intentional pills retain their shape. */
export interface RadiusScale {detail:number;inset:number;control:number;panel:number}
export function radiusVariables(radii:Partial<RadiusScale>={}){
 return Object.fromEntries((['detail','inset','control','panel'] as const).flatMap(role=>{
  const value=radii[role];return typeof value==='number'&&Number.isFinite(value)&&value>=0?[[`--mx-${role}-radius`,`${value}px`]]:[];
 }));
}
