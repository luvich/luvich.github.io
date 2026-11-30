// Orthographic 3D projection of a 3×3×3 array. Each cell represents one entry.
// Canvas painter's algorithm, with opaque cells and back-face culling.
type Vec = [number,number,number];
type Face = { p:Vec[]; depth:number; layer:number; shade:number };
const palette:Vec[]=[[70,175,145],[151,119,228],[226,170,88]];
const faces = [
  {ids:[0,3,2,1],n:[0,0,-1]}, {ids:[4,5,6,7],n:[0,0,1]},
  {ids:[0,4,7,3],n:[-1,0,0]}, {ids:[1,2,6,5],n:[1,0,0]},
  {ids:[0,1,5,4],n:[0,-1,0]}, {ids:[3,7,6,2],n:[0,1,0]},
];
export function drawTensor(ctx:CanvasRenderingContext2D,w:number,h:number,yaw:number,selected:number,spread:number){
  ctx.clearRect(0,0,w,h);
  const a=.52, ca=Math.cos(a),sa=Math.sin(a),cy=Math.cos(yaw),sy=Math.sin(yaw);
  const scale=Math.min(w/6.9,h/5.1), ox=w*.5,oy=h*.48;
  function rotate(x:number,y:number,z:number):Vec{const xx=x*cy+z*sy,zz=-x*sy+z*cy;return [xx,y*ca-zz*sa,y*sa+zz*ca];}
  function project(x:number,y:number,z:number):Vec{const [u,v,d]=rotate(x,y,z);return [ox+u*scale,oy-v*scale,d];}
  // A soft elliptical shadow anchors the sculpture in the studio.
  ctx.save();ctx.translate(ox,h*.86);ctx.scale(1,.25);const shadow=ctx.createRadialGradient(0,0,0,0,0,scale*2.6);shadow.addColorStop(0,'rgba(0,0,0,.62)');shadow.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=shadow;ctx.fillRect(-scale*2.6,-scale*2.6,scale*5.2,scale*5.2);ctx.restore();
  const items:Face[]=[];const d=.43;
  const verts:Vec[]=[[-d,-d,-d],[d,-d,-d],[d,d,-d],[-d,d,-d],[-d,-d,d],[d,-d,d],[d,d,d],[-d,d,d]];
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++){
    if(selected!==-1&&selected!==k)continue;
    const x=(i-1)*1.04,y=(j-1)*1.04,z=(k-1)*(1.04+spread*.88);
    const v=verts.map(([a,b,c])=>project(x+a,y+b,z+c));
    for(const f of faces){
      const n=rotate(f.n[0],f.n[1],f.n[2]);if(n[2]<=0.00001)continue;
      const p=f.ids.map(i=>v[i]);const light=Math.max(0,n[0]*-.37+n[1]*.76+n[2]*.53);
      items.push({p,depth:p.reduce((sum,v)=>sum+v[2],0)/4,layer:k,shade:.48+.5*light});
    }
  }
  items.sort((a,b)=>a.depth-b.depth);
  for(const face of items){
    const {p,layer,shade}=face;const color=palette[layer];
    const xs=p.map(v=>v[0]),ys=p.map(v=>v[1]);const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    const g=ctx.createLinearGradient(x0,y0,x1+0.01,y1+0.01);
    const rgb=(s:number,white:number)=>`rgb(${color.map(v=>Math.min(255,Math.round(v*s+white))).join(',')})`;
    g.addColorStop(0,rgb(shade*1.13,52));g.addColorStop(.28,rgb(shade,12));g.addColorStop(.66,rgb(shade*.78,0));g.addColorStop(1,rgb(shade,24));
    ctx.beginPath();p.forEach((v,i)=>i?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1]));ctx.closePath();ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='rgba(218,244,234,.35)';ctx.lineWidth=.7;ctx.stroke();
    ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);ctx.lineTo(p[1][0],p[1][1]);ctx.strokeStyle='rgba(255,255,245,.46)';ctx.lineWidth=.8;ctx.stroke();
  }
}
