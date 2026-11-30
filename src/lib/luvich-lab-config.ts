// Serializable, bounded parameters shared by the Markdown compiler and browser.
export const configurableLabs = Object.freeze({
  'linear-transform': Object.freeze({a:1,b:0.5,c:0,d:1}),
  'quadratic': Object.freeze({a:1,b:0,c:0}),
});
/** @param {string} kind @param {Record<string, unknown>} attrs @param {boolean} [strict] */
export function labParameters(kind: string, attrs: Record<string, unknown>, strict = true): Record<string, number> {
  const schema: Readonly<Record<string, number>> = Object.hasOwn(configurableLabs,kind) ? configurableLabs[kind as keyof typeof configurableLabs] : {};
  /** @type {Record<string, number>} */
  const result: Record<string, number> = {};
  for (const [key, fallback] of Object.entries(schema)) {
    const raw = attrs[key];
    if (raw === undefined) {result[key]=fallback;continue;}
    const value = typeof raw==='number' ? raw : typeof raw==='string' && /^-?\d+(?:\.\d)?$/.test(raw) ? Number(raw) : NaN;
    if (!Number.isFinite(value) || Math.abs(value)>2 || Math.abs(value*10-Math.round(value*10))>1e-8) {
      if (strict) throw new Error(`Invalid ${kind} parameter ${key}: expected -2 to 2 in steps of 0.1`);
      result[key]=fallback;
    } else result[key]=Math.round(value*10)/10 || 0;
  }
  if(strict) for(const key of Object.keys(attrs)) if(!['kind','lang'].includes(key)&&!Object.hasOwn(schema,key)) throw new Error(`Unknown ${kind} parameter: ${key}`);
  return result;
}
/** @param {Record<string,number>} p */
export function linearMetrics(p: Record<string, number>) {
  const [a,b,c,d]=[p.a,p.b,p.c,p.d].map(v=>Math.round(v*10));
  const det=(a*d-b*c)/100;
  return {det,area:Math.abs(det),rank:det!==0?2:[a,b,c,d].some(Boolean)?1:0};
}
/** @param {Record<string,number>} p @param {number} x */
export function quadraticValue(p: Record<string, number>, x: number): number {return p.a*x*x+p.b*x+p.c;}
/** @param {Record<string,number>} p */
export function quadraticMetrics(p: Record<string, number>) {
  const a=Math.round(p.a*10),b=Math.round(p.b*10),c=Math.round(p.c*10);
  if(a===0) return {degree:b!==0?1:0,discriminant:null,vertex:null,roots:b!==0?1:c===0?Infinity:0};
  const delta=b*b-4*a*c;
  const x=-b/(2*a);
  return {degree:2,discriminant:delta/100,vertex:[x,quadraticValue(p,x)],roots:delta>0?2:delta===0?1:0};
}
