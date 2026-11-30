export type FigureKind = 'figure' | 'image-compare';
export type Hotspot = {x:number;y:number;label:string;note:string};
const localImage = /^\/(?:images|garden\/art|garden-art)\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:png|jpg|jpeg|webp|avif|svg)$/i;
const defaults={src:'/images/luvich-figures/square.svg',alt:'',title:'',hotspots:''};
const compareDefaults={src:defaults.src,after:'/images/luvich-figures/shear.svg',alt:'',afterAlt:'',title:'',beforeLabel:'',afterLabel:''};
export function parseHotspots(raw:string):Hotspot[]{
 if(!raw)return [];
 const entries=raw.split('|');if(entries.length>6)throw new Error('Figure supports at most six hotspots');
 return entries.map(entry=>{const parts=entry.split(':').map(s=>s.trim());if(parts.length!==4)throw new Error('Hotspots must use x:y:label:note');const [xs,ys,label,note]=parts;
 if(!/^\d{1,3}(?:\.\d)?$/.test(xs)||!/^\d{1,3}(?:\.\d)?$/.test(ys)||Number(xs)<0||Number(xs)>100||Number(ys)<0||Number(ys)>100||!label||label.length>40||!note||note.length>120)throw new Error('Invalid hotspot');
 return {x:Number(xs),y:Number(ys),label,note};});
}
export function figureParameters(kind:FigureKind,attrs:Record<string,unknown>):Record<string,string>{
 const out:Record<string,string>={...(kind==='figure'?defaults:compareDefaults)};
 for(const k of Object.keys(attrs))if(!['kind','lang',...Object.keys(out)].includes(k))throw new Error(`Unknown figure parameter: ${k}`);
 for(const k of Object.keys(out)){const raw=attrs[k];if(raw===undefined)continue;
 if(typeof raw!=='string'||raw.length>(k==='hotspots'?1100:k==='src'||k==='after'?160:160)||/[\u0000-\u001f\u007f]/.test(raw))throw new Error(`Invalid figure parameter: ${k}`);out[k]=raw;}
 for(const k of ['src',...(kind==='image-compare'?['after']:[])])if(!localImage.test(out[k]))throw new Error('Figure images must be local public image paths');
 if(!out.alt.trim()||(kind==='image-compare'&&!out.afterAlt.trim()))throw new Error('Figure requires descriptive alt text for each image');
 if(kind==='figure')parseHotspots(out.hotspots);
 return out;
}
export function matchingAspect(w1:number,h1:number,w2:number,h2:number):boolean{
 return [w1,h1,w2,h2].every(v=>Number.isFinite(v)&&v>0)&&Math.abs((w1/h1)/(w2/h2)-1)<=0.01;
}
