// Orthographic geometry and projection onto a plane through the origin.
export type Vec3 = readonly [number,number,number];
const defaults = {x:1.5,y:1,z:2,nx:0,ny:0,nz:1};
export type GeometryConfig = typeof defaults;
export function geometryParameters(attrs:Record<string,unknown>):GeometryConfig {
  const result={...defaults};
  for(const key of Object.keys(attrs)) if(!['kind','lang',...Object.keys(defaults)].includes(key)) throw new Error(`Unknown geometry parameter: ${key}`);
  for(const key of Object.keys(defaults) as (keyof GeometryConfig)[]){
    const raw=attrs[key]; if(raw===undefined)continue;
    const value=typeof raw==='number'?raw:typeof raw==='string'&&/^-?\d+(?:\.\d)?$/.test(raw)?Number(raw):NaN;
    if(!Number.isFinite(value)||Math.abs(value)>2||!Number.isInteger(value*2))throw new Error(`Invalid geometry parameter ${key}: expected -2 to 2 in steps of 0.5`);
    result[key]=value||0;
  }
  if(result.nx===0&&result.ny===0&&result.nz===0)throw new Error('Geometry plane normal must be nonzero');
  return result;
}
export const dot=(a:Vec3,b:Vec3):number=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const scale=(v:Vec3,k:number):Vec3=>[v[0]*k,v[1]*k,v[2]*k];
export const add=(a:Vec3,b:Vec3):Vec3=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
export const cross=(a:Vec3,b:Vec3):Vec3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const norm=(v:Vec3):number=>Math.hypot(...v);
export function projectOntoPlane(v:Vec3,n:Vec3){
  const nn=dot(n,n);if(nn===0)return null;
  const residual=scale(n,dot(v,n)/nn),projection=add(v,scale(residual,-1));
  return {projection,residual,distance:norm(residual)};
}
export function planeBasis(n:Vec3):readonly [Vec3,Vec3]|null{
  const length=norm(n);if(length===0)return null;
  const unit=scale(n,1/length);const i=[0,1,2].reduce((best,j)=>Math.abs(unit[j])<Math.abs(unit[best])?j:best,0);
  const axis:Vec3=i===0?[1,0,0]:i===1?[0,1,0]:[0,0,1];
  const a=cross(unit,axis),u=scale(a,1/norm(a));return [u,cross(unit,u)];
}
// Fixed world-space scale, orthographic camera; yaw about z, pitch above xy.
export function screenPoint(v:Vec3,yaw:number,pitch:number):readonly [number,number]{
  const t=yaw*Math.PI/180,p=pitch*Math.PI/180;
  const x=Math.cos(t)*v[0]-Math.sin(t)*v[1];
  const y=Math.sin(t)*v[0]+Math.cos(t)*v[1];
  return [x,Math.sin(p)*y-Math.cos(p)*v[2]];
}
