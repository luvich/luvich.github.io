// Three-way tensor indexing. Zero-based internally, one-based in the UI.
// For mode n the smaller remaining axis varies fastest (column-major convention).
export type Triple = [number, number, number];
export type Axis = 0 | 1 | 2;
export const axes = [0, 1, 2] as const;
export function validDims(d: Triple): boolean {
  return d.every(x => Number.isInteger(x) && x >= 1 && x <= 5);
}
export function otherAxes(mode: Axis): Axis[] { return axes.filter(a => a !== mode); }
export function size(d: Triple): number { return d[0]*d[1]*d[2]; }
export function offset(d: Triple, p: Triple): number { return p[0]+d[0]*(p[1]+d[1]*p[2]); }
export function coordinate(d: Triple, linear: number): Triple {
  return [linear%d[0], Math.floor(linear/d[0])%d[1], Math.floor(linear/(d[0]*d[1]))];
}
export function column(d: Triple, mode: Axis, p: Triple): number {
  const [a,b]=otherAxes(mode); return p[a]+d[a]*p[b];
}
export function fromMatrix(d: Triple, mode: Axis, row: number, col: number): Triple {
  const [a,b]=otherAxes(mode); const p:Triple=[0,0,0];
  p[mode]=row; p[a]=col%d[a]; p[b]=Math.floor(col/d[a]); return p;
}
export function defaultValue(p: Triple): number { return 100*(p[0]+1)+10*(p[1]+1)+p[2]+1; }
export function initialValues(d: Triple): number[] {
  return Array.from({length:size(d)},(_,i)=>defaultValue(coordinate(d,i)));
}
export function resizeValues(oldDims: Triple, oldValues: number[], next: Triple): number[] {
  return Array.from({length:size(next)},(_,i)=>{
    const p=coordinate(next,i); return p.every((v,a)=>v<oldDims[a])?oldValues[offset(oldDims,p)]:defaultValue(p);
  });
}
export function fiber(d: Triple, values: number[], mode: Axis, col: number): number[] {
  return Array.from({length:d[mode]},(_,r)=>values[offset(d,fromMatrix(d,mode,r,col))]);
}

export type TensorView = 'all' | 'slice' | 'fiber';
// A slice fixes one coordinate; a fiber varies one coordinate.
export function inTensorView(p: Triple, selected: Triple, view: TensorView, axis: Axis): boolean {
  if (view === 'all') return true;
  if (view === 'slice') return p[axis] === selected[axis];
  return p.every((v, a) => a === axis || v === selected[a]);
}
