import { column, coordinate, fiber, fromMatrix, initialValues, offset, otherAxes, resizeValues, size, inTensorView, type Axis, type Triple, type TensorView } from '../../lib/luvich-tensor';

const ns='http://www.w3.org/2000/svg';
const names=['i','j','k'];
let instanceCount=0;
function svg<K extends keyof SVGElementTagNameMap>(tag:K,attrs:Record<string,string|number>,value?:string): SVGElementTagNameMap[K] {
  const el=document.createElementNS(ns,tag); for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v)); if(value!==undefined)el.textContent=value; return el;
}
function button(text:string,click:()=>void){const b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',click);return b;}
export function mountTensorExplorer(root:HTMLElement){
  if(root.dataset.mounted)return;
  root.dataset.mounted='true';
  const vi=root.dataset.locale==='vi';
  const instance=++instanceCount;
  const get=<T extends HTMLElement=HTMLElement>(q:string)=>root.querySelector<T>(q)!;
  const all=<T extends HTMLElement=HTMLElement>(q:string)=>Array.from(root.querySelectorAll<T>(q));
  const dimInputs=all<HTMLSelectElement>('[data-dim]'), indexInputs=all<HTMLSelectElement>('[data-index]');
  const valueInput=get<HTMLInputElement>('[data-value]'), labels=get<HTMLInputElement>('[data-labels]'), assemble=get<HTMLInputElement>('[data-assemble]');
  const picture=root.querySelector<SVGSVGElement>('[data-cube]')!;
  const unfoldPicture=root.querySelector<SVGSVGElement>('[data-unfold-cube]')!;
  const fiberAxisInput=get<HTMLSelectElement>('[data-fiber-axis]'), spread=get<HTMLInputElement>('[data-spread]');
  const table=get<HTMLTableElement>('[data-matrix]'), vector=get('[data-vector]');
  const sliceAxisInput=get<HTMLSelectElement>('[data-slice-axis]'), sliceIndexInput=get<HTMLSelectElement>('[data-slice-index]');
  let dims:Triple=[3,3,3], point:Triple=[0,0,0], mode:Axis=0, sliceAxis:Axis=2, fiberAxis:Axis=0, values=initialValues(dims), view:TensorView='all', yaw=.65;
  let matrixCells:HTMLButtonElement[][]=[], colButtons:HTMLButtonElement[]=[], vectorButtons:HTMLButtonElement[]=[];
  const countCols=()=>size(dims)/dims[mode];
  const selectedCol=()=>column(dims,mode,point);
  const labelPoint=(p:Triple)=>`(${p.map(x=>x+1).join(', ')})`;
  const labelFixed=(c:number)=>{const p=fromMatrix(dims,mode,0,c);return otherAxes(mode).map(a=>`${names[a]}=${p[a]+1}`).join(', ');};
  function choose(row:number,col:number){point=fromMatrix(dims,mode,row,col);sync();}
  function rebuild(){
    const thead=document.createElement('thead'), head=document.createElement('tr'), corner=document.createElement('th');corner.textContent=`X(${mode+1})`;head.append(corner);
    colButtons=Array.from({length:countCols()},(_,c)=>{const th=document.createElement('th');th.scope='col';const b=button(String(c+1),()=>choose(point[mode],c));b.setAttribute('aria-label',`${vi?'Cột':'Column'} ${c+1}, ${labelFixed(c)}`);th.append(b);head.append(th);return b;});
    thead.append(head); const tbody=document.createElement('tbody');
    matrixCells=Array.from({length:dims[mode]},(_,r)=>{const tr=document.createElement('tr'), th=document.createElement('th');th.scope='row';th.textContent=`${names[mode]}=${r+1}`;tr.append(th);const row=Array.from({length:countCols()},(_,c)=>{const td=document.createElement('td'), b=button('',()=>choose(r,c));td.append(b);tr.append(td);return b;});tbody.append(tr);return row;});
    table.replaceChildren(thead,tbody);
    vectorButtons=Array.from({length:dims[mode]},(_,r)=>button('',()=>choose(r,selectedCol())));vector.replaceChildren(...vectorButtons);
  }
  function renderCube(picture:SVGSVGElement, view:TensorView, axis:Axis, suffix:string){
    const spacing=1+Number(spread.value)*.005;
    const rotate=(x:number,y:number,z:number):Triple=>{const u=x*Math.cos(yaw)+z*Math.sin(yaw),v=-x*Math.sin(yaw)+z*Math.cos(yaw);return [u,y*.88-v*.48,y*.48+v*.88];};
    const centers=values.map((_,n)=>{const p=coordinate(dims,n);const x=(p[0]-(dims[0]-1)/2)*spacing,y=(p[1]-(dims[1]-1)/2)*spacing,z=(p[2]-(dims[2]-1)/2)*spacing;return {p,x,y,z,depth:rotate(x,y,z)[2]};}).filter(({p})=>inTensorView(p,point,view,axis));
    const bounds=centers.flatMap(({x,y,z})=>[-.4,.4].flatMap(a=>[-.4,.4].flatMap(b=>[-.4,.4].map(c=>rotate(x+a,y+b,z+c)))));
    const xs=bounds.map(p=>p[0]),ys=bounds.map(p=>p[1]);
    const left=Math.min(...xs),right=Math.max(...xs),bottom=Math.min(...ys),top=Math.max(...ys);
    const scale=Math.min(view==='all'?74:100,324/(right-left),226/(top-bottom));
    const project=(x:number,y:number,z:number):Triple=>{const [a,b,d]=rotate(x,y,z);return [200+(a-(left+right)/2)*scale,145-(b-(top+bottom)/2)*scale,d];};
    // Draw the actual visible subset in depth order; never ghost hidden entries.
    centers.sort((a,b)=>a.depth-b.depth);
    const palettes=[['#75c4b2','#428b82','#2a5a59'],['#b5a0e0','#8068b1','#58437f'],['#efc983','#bc8d47','#835c2b'],['#96badb','#5e8eb5','#3b6489'],['#e2a0b7','#b06a85','#79475d']];
    const group=svg('g',{}), defs=svg('defs',{});
    const colorsets=[...palettes,['#f3d38b','#bf944a','#8b682f']];
    const shadeColor=(hex:string,amount:number)=>'#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*(1-Math.abs(amount))+(amount>0?255:0)*Math.abs(amount)).toString(16).padStart(2,'0')).join('');
    const gradientId=(layer:number,shade:number)=>`tx-${instance}-${suffix}-${layer}-${shade}`;
    colorsets.forEach((colors,layer)=>colors.forEach((color,shade)=>{
      const grad=svg('linearGradient',{id:gradientId(layer,shade),x1:'0%',y1:'0%',x2:'100%',y2:'100%'});
      grad.append(svg('stop',{offset:'0%','stop-color':shadeColor(color,.29)}),svg('stop',{offset:'45%','stop-color':color}),svg('stop',{offset:'100%','stop-color':shadeColor(color,-.24)}));defs.append(grad);
    }));
    const verts:Triple[]=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
    const faces:{ids:number[];normal:Triple;shade:number}[]=[{ids:[0,3,2,1],normal:[0,0,-1],shade:0},{ids:[4,5,6,7],normal:[0,0,1],shade:1},{ids:[0,4,7,3],normal:[-1,0,0],shade:2},{ids:[1,2,6,5],normal:[1,0,0],shade:2},{ids:[0,1,5,4],normal:[0,-1,0],shade:2},{ids:[3,7,6,2],normal:[0,1,0],shade:0}];
    for(const {p,x,y,z} of centers){
      const active=p.every((v,a)=>v===point[a]), highlighted=view==='fiber';
      const g=svg('g',{'data-entry':p.join(',')});
      const d=.37, vertices=verts.map(([a,b,c])=>project(x+a*d,y+b*d,z+c*d));
      const visible=faces.filter(f=>rotate(...f.normal)[2]>1e-6).map(f=>({...f,points:f.ids.map(n=>vertices[n])}));
      const layer=highlighted?5:p[2];
      for(const f of visible)g.append(svg('polygon',{points:f.points.map(p=>`${p[0]},${p[1]}`).join(' '),fill:`url(#${gradientId(layer,f.shade)})`,stroke:active?'#fffdf2':highlighted?'#f5da98':'#b4ded0','stroke-width':active?2:0.8,'stroke-linejoin':'round'}));
      if(labels.checked){const f=visible.reduce((best,f)=>rotate(...f.normal)[2]>rotate(...best.normal)[2]?f:best);const xx=f.points.reduce((s,p)=>s+p[0],0)/4,yy=f.points.reduce((s,p)=>s+p[1],0)/4;g.append(svg('text',{x:xx,y:yy+3,'text-anchor':'middle','font-size':Math.max(8,Math.min(13,scale*.25)),fill:'#fffdf2',stroke:'#10292e','stroke-width':2,'paint-order':'stroke', 'font-weight':600},String(values[offset(dims,p)])));}
      const title=svg('title',{},`X${labelPoint(p)} = ${values[offset(dims,p)]}`);g.append(title);group.append(g);
    }
    const triad=svg('g',{'aria-hidden':'true'});
    for(const a of [0,1,2] as Axis[]){const p:Triple=[0,0,0];p[a]=1;const [u,v]=rotate(...p);const x=37+u*24,y=267-v*24;
      const color=view!=='all'&&a===axis?'#f3d38b':'#a9d3c5';triad.append(svg('line',{x1:37,y1:267,x2:x,y2:y,stroke:color,'stroke-width':2}),svg('text',{x:x+u*7,y:y-v*7+3,fill:color,'font-size':11,'text-anchor':'middle'},names[a]));}
    const floor=svg('ellipse',{cx:200,cy:265,rx:Math.min(138,(right-left)*scale*.45),ry:8,fill:'#0b2026',opacity:.45});
    picture.replaceChildren(defs,floor,group,triad);
  }
  function draw(){renderCube(picture,view,view==='slice'?sliceAxis:fiberAxis,'explore');renderCube(unfoldPicture,'fiber',mode,'unfold');}
  function sync(){
    const c=selectedCol(), row=point[mode];
    get('[data-shape]').textContent=dims.join(' × ');get('[data-total]').textContent=`${size(dims)} ${vi?'phần tử':'entries'}`;
    dimInputs.forEach((el,a)=>el.value=String(dims[a]));
    indexInputs.forEach((el,a)=>{if(el.options.length!==dims[a])el.replaceChildren(...Array.from({length:dims[a]},(_,n)=>new Option(String(n+1),String(n))));el.value=String(point[a]);});
    valueInput.value=String(values[offset(dims,point)]);get('[data-error]').textContent='';
    all<HTMLButtonElement>('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.mode)===mode)));
    all<HTMLButtonElement>('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
    get('[data-view-layout]').dataset.viewLayout=view;
    get('[data-slice-controls]').hidden=view!=='slice';
    get('[data-fiber-controls]').hidden=view!=='fiber';fiberAxisInput.value=String(fiberAxis);
    sliceAxisInput.value=String(sliceAxis);
    if(sliceIndexInput.options.length!==dims[sliceAxis])sliceIndexInput.replaceChildren(...Array.from({length:dims[sliceAxis]},(_,n)=>new Option(String(n+1),String(n))));
    sliceIndexInput.value=String(point[sliceAxis]);
    const visibleCount=view==='all'?size(dims):view==='slice'?size(dims)/dims[sliceAxis]:dims[fiberAxis];
    const description=view==='all'?(vi?'Toàn bộ tensor':'Full tensor'):view==='slice'?`X(${point.map((p,a)=>a===sliceAxis?String(p+1):':').join(', ')})`: `Fiber ${names[fiberAxis]} · X(${point.map((p,a)=>a===fiberAxis?':':String(p+1)).join(', ')})`;
    const viewStatus=`${description} · ${vi?'Hiện':'Showing'} ${visibleCount}/${size(dims)} ${vi?'phần tử':'entries'}`;
    get('[data-view-status]').textContent=viewStatus;picture.setAttribute('aria-label',viewStatus);

    get('[data-assembly-status]').textContent=assemble.checked?`${vi?'Đã ghép':'Assembled'} ${c+1} / ${countCols()} ${vi?'cột':'columns'}`:'';
    get('[data-col]').textContent=`${c+1} / ${countCols()}`;
    const indices=point.map((p,a)=>a===mode?':':String(p+1)).join(', ');
    get('[data-unfold-shape]').textContent=`${dims[mode]} ${vi?'phần tử':'entries'}`;unfoldPicture.setAttribute('aria-label',`Mode ${mode+1} · X(${indices})`);
    get('[data-fiber-label]').textContent=`X(${indices}) · ${labelFixed(c)}`;
    get('[data-matrix-shape]').textContent=`X(${mode+1}) ∈ ℝ ${dims[mode]} × ${countCols()}`;
    const [a,b]=otherAxes(mode), symbols=['I','J','K'];
    get('[data-rule]').textContent=`${vi?'Hàng':'Row'} = ${names[mode]}\n${vi?'Cột':'Column'} = ${names[a]} + ${symbols[a]}(${names[b]} − 1)\n${vi?'Chỉ số bắt đầu từ 1.':'Indices start at 1.'}`;
    get('[data-map]').textContent=`X${labelPoint(point)} = X(${mode+1})(${row+1}, ${c+1}) = ${values[offset(dims,point)]}`;
    get<HTMLButtonElement>('[data-prev]').disabled=c===0;get<HTMLButtonElement>('[data-next]').disabled=c===countCols()-1;
    const fv=fiber(dims,values,mode,c);
    vectorButtons.forEach((b,r)=>{b.textContent=`${names[mode]}=${r+1} · ${fv[r]}`;b.dataset.active=String(r===row);b.setAttribute('aria-pressed',String(r===row));});
    colButtons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===c)));
    matrixCells.forEach((cells,r)=>cells.forEach((b,n)=>{const p=fromMatrix(dims,mode,r,n), val=values[offset(dims,p)];const pending=assemble.checked&&n>c;b.textContent=pending?'·':String(val);b.dataset.pending=String(pending);b.dataset.inFiber=String(n===c);b.dataset.active=String(n===c&&r===row);b.setAttribute('aria-pressed',String(n===c&&r===row));b.setAttribute('aria-label',pending?`${vi?'Mở cột':'Reveal column'} ${n+1}, X${labelPoint(p)}`:`X${labelPoint(p)} = ${val}`);}));
    draw();
  }
  function resize(next:Triple){values=resizeValues(dims,values,next);dims=next;point=point.map((p,a)=>Math.min(p,dims[a]-1)) as Triple;rebuild();sync();}
  dimInputs.forEach(el=>el.addEventListener('change',()=>resize(dimInputs.map(x=>Number(x.value)) as Triple)));
  get('[data-example]').addEventListener('click',()=>resize([2,3,4]));
  get('[data-reset]').addEventListener('click',()=>{values=initialValues(dims);sync();});
  indexInputs.forEach(el=>el.addEventListener('change',()=>{point=indexInputs.map(x=>Number(x.value)) as Triple;sync();}));
  function save(){const v=valueInput.valueAsNumber;if(!valueInput.checkValidity()||!Number.isInteger(v)){get('[data-error]').textContent=vi?'Nhập số nguyên từ −999 đến 999.':'Enter an integer from −999 to 999.';return;}values[offset(dims,point)]=v;sync();}
  get('[data-save]').addEventListener('click',save);valueInput.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();save();}});
  all<HTMLButtonElement>('[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=Number(b.dataset.mode) as Axis;rebuild();sync();}));
  all<HTMLButtonElement>('[data-view]').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view as TensorView;sync();}));
  fiberAxisInput.addEventListener('change',()=>{fiberAxis=Number(fiberAxisInput.value) as Axis;sync();});
  spread.addEventListener('input',draw);
  sliceAxisInput.addEventListener('change',()=>{sliceAxis=Number(sliceAxisInput.value) as Axis;sync();});
  sliceIndexInput.addEventListener('change',()=>{point[sliceAxis]=Number(sliceIndexInput.value);sync();});
  all<HTMLButtonElement>('[data-rotate]').forEach(b=>b.addEventListener('click',()=>{yaw+=Number(b.dataset.rotate)*.28;draw();}));
  let drag:number|null=null,lastX=0;
  picture.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;drag=e.pointerId;lastX=e.clientX;picture.setPointerCapture(e.pointerId);});
  picture.addEventListener('pointermove',e=>{if(drag!==e.pointerId)return;yaw+=(e.clientX-lastX)*.012;lastX=e.clientX;draw();});
  const end=(e:PointerEvent)=>{if(drag===e.pointerId)drag=null;};
  picture.addEventListener('pointerup',end);picture.addEventListener('pointercancel',end);picture.addEventListener('lostpointercapture',end);
  labels.addEventListener('change',draw);
  assemble.addEventListener('change',()=>{if(assemble.checked)choose(point[mode],0);else sync();});
  get('[data-prev]').addEventListener('click',()=>{if(selectedCol()>0)choose(point[mode],selectedCol()-1);});
  get('[data-next]').addEventListener('click',()=>{if(selectedCol()<countCols()-1)choose(point[mode],selectedCol()+1);});
  rebuild();sync();get<HTMLFieldSetElement>('[data-controls]').disabled=false;
}
