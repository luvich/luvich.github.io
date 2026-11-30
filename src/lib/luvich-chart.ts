export type ChartMode = 'line' | 'bar' | 'scatter';
export type ChartPoint = {x:number; y:number};
export type ChartConfig = {mode:ChartMode; points:ChartPoint[]; title:string; xLabel:string; yLabel:string};
const defaults = {mode:'line', data:'0:2,1:4,2:3,3:7,4:6',title:'',xLabel:'x',yLabel:'y'};
const number = /^-?\d{1,5}(?:\.\d{1,4})?$/;
export function chartParameters(attrs:Record<string,unknown>):Record<string,string> {
  for(const k of Object.keys(attrs)) if(!['kind','lang',...Object.keys(defaults)].includes(k)) throw new Error(`Unknown chart parameter: ${k}`);
  const out = {...defaults};
  for(const key of Object.keys(defaults) as (keyof typeof defaults)[]){
    const raw=attrs[key]; if(raw===undefined)continue;
    if(typeof raw!=='string'||raw.length>(key==='data'?1500:80)||/[\u0000-\u001f\u007f]/.test(raw)) throw new Error(`Invalid chart parameter: ${key}`);
    out[key]=raw;
  }
  if(!['line','bar','scatter'].includes(out.mode))throw new Error('Chart mode must be line, bar or scatter');
  const parts=out.data.split(',');
  if(parts.length<2||parts.length>30)throw new Error('Chart needs 2–30 points');
  const points=parts.map(part=>{const values=part.split(':').map(s=>s.trim());if(values.length!==2||!values.every(s=>number.test(s)))throw new Error('Chart data must be x:y pairs, using decimal points');return values.map(Number);});
  if(out.mode!=='scatter'&&points.some((p,i)=>i>0&&p[0]<=points[i-1][0]))throw new Error('Line/bar x values must increase strictly');
  out.data=points.map(p=>p.join(':')).join(',');
  return out;
}
export function chartConfig(attrs:Record<string,unknown>):ChartConfig {
  const p=chartParameters(attrs);
  return {mode:p.mode as ChartMode,points:p.data.split(',').map(pair=>{const [x,y]=pair.split(':').map(Number);return {x,y};}),title:p.title,xLabel:p.xLabel,yLabel:p.yLabel};
}
export function chartBounds(points:ChartPoint[],mode:ChartMode){
  const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
  let xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
  if(mode==='bar'){ymin=Math.min(0,ymin);ymax=Math.max(0,ymax);const pad=(xmax-xmin||1)/Math.max(2,points.length);xmin-=pad;xmax+=pad;}
  if(xmin===xmax){xmin-=1;xmax+=1;}if(ymin===ymax){ymin-=1;ymax+=1;}
  return {xmin,xmax,ymin,ymax};
}
