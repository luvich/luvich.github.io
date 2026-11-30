export function toggle(board: readonly boolean[], index: number): boolean[] {
  const row=Math.floor(index/3), col=index%3;
  return board.map((on,i)=>Math.abs(Math.floor(i/3)-row)+Math.abs(i%3-col)<=1?!on:on);
}
export function fromMoves(moves: readonly number[]): boolean[] {
  return moves.reduce<boolean[]>((board,i)=>toggle(board,i),Array<boolean>(9).fill(false));
}
export const initialBoard=()=>fromMoves([0,2,6,8]);
export function makePuzzle(previous: readonly boolean[], random:()=>number=Math.random): boolean[] {
  // Bounded attempts, with a deterministic distinct solvable fallback.
  for(let attempt=0;attempt<12;attempt++) {
    const indices=Array.from({length:9},(_,i)=>i);
    for(let i=8;i>0;i--){const j=Math.floor(random()*(i+1));[indices[i],indices[j]]=[indices[j],indices[i]];}
    const board=fromMoves(indices.slice(0,3+Math.floor(random()*4)));
    if(board.some(Boolean)&&board.some((on,i)=>on!==previous[i]))return board;
  }
  const fallback=fromMoves([0,4,8]);
  return fallback.some((on,i)=>on!==previous[i])?fallback:initialBoard();
}
