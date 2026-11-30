import {labCatalog,mathBlocks,literatureBlocks,initialLab,labSnippet,blockSnippet,type LabKind,type Locale} from './luvich-component-library.ts';
export type GalleryGroup='lab'|'math'|'literature';
const english:Record<string,string>={definition:'Definition',theorem:'Theorem',lemma:'Lemma',proposition:'Proposition',proof:'Proof',example:'Example',intuition:'Intuition',remark:'Remark',exercise:'Exercise',solution:'Solution',experiment:'Experiment',parallel:'Parallel reading',original:'Original text',translation:'Translation','literary-quote':'Literary quote','translation-note':'Translation note','literary-commentary':'Literary commentary'};
const symbols:Record<string,string>={figure:'⊕','image-compare':'◐','geometry-3d':'⊥',chart:'↗','linear-transform':'▱',quadratic:'∪',tensor:'▦',determinant:'△','matrix-completion':'?', 'lights-out':'✦',definition:'≔',theorem:'∀',lemma:'∴',proposition:'⇒',proof:'□',example:'∗',intuition:'✧',remark:'!',exercise:'?',solution:'✓',experiment:'∆',parallel:'Ⅱ',original:'Aa',translation:'Àa','literary-quote':'❝','translation-note':'※','literary-commentary':'¶'};
export const galleryItems=[...Object.entries(labCatalog).map(([id,v])=>({id,vi:v.vi,en:v.en,group:'lab' as const,symbol:symbols[id]??'◇'})),...([['math',mathBlocks],['literature',literatureBlocks]] as const).flatMap(([group,blocks])=>Object.entries(blocks).map(([id,vi])=>({id,vi,en:english[id]??id,group,symbol:symbols[id]??'◇'})))];
const fold=(s:string)=>s.toLocaleLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d');
export function filterGallery(term:string,group:string){const q=fold(term.trim()).split(/\s+/).filter(Boolean);return galleryItems.filter(i=>(group==='all'||i.group===group)&&q.every(t=>fold(`${i.id} ${i.vi} ${i.en}`).includes(t)));}
export type GallerySelection={id:string;locale:Locale;attrs:Record<string,string|number>};
// Rebuild from validated structured fields in both gallery and Studio. Never accept arbitrary Markdown over postMessage.
export function gallerySnippet(input:unknown):{snippet:string;path?:string}{
 if(!input||typeof input!=='object')throw Error('Invalid component selection');
 const {id,locale,attrs}=input as GallerySelection;
 const item=galleryItems.find(i=>i.id===id);
 if(!item||!['vi','en'].includes(locale)||!attrs||typeof attrs!=='object'||Array.isArray(attrs))throw Error('Invalid component selection');
 const keys=Object.keys(attrs);
 if(item.group!=='lab'){if(keys.length)throw Error('Unexpected block parameters');return {snippet:blockSnippet(id,locale)};}
 const defaults=initialLab(id as LabKind);
 if(keys.some(k=>!Object.hasOwn(defaults,k))||Object.values(attrs).some(v=>typeof v!=='string'&&typeof v!=='number'))throw Error('Unexpected lab parameters');
 return labSnippet(id as LabKind,locale,attrs);
}
