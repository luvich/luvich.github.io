import { series, worlds } from '../utils/garden-catalog.ts';
export type StudioDraft={title:string;description:string;lang:'vi'|'en';world:string;series:string;seriesOrder:string;translationKey:string;slug:string;body:string;published:string;image:string};
export const draftKey='luvich:studio:draft:v1';
export function blankDraft():StudioDraft{return {title:'',description:'',lang:'vi',world:'mathematics',series:'',seriesOrder:'',translationKey:'',slug:'',body:'',image:'',published:new Date().toISOString().slice(0,10)};}
export function restoreDraft(raw:string|null):StudioDraft{const base=blankDraft();if(raw===null)return base;const x=JSON.parse(raw);if(!x||typeof x!=='object'||Array.isArray(x))throw new Error('Invalid draft');for(const k of Object.keys(base) as (keyof StudioDraft)[]){if(k==='image'&&x[k]===undefined)x[k]='';if(typeof x[k]!=='string')throw new Error('Invalid draft field: '+k);}if(!['vi','en'].includes(x.lang)||!worlds.some(w=>w===x.world))throw new Error('Invalid draft metadata');return Object.fromEntries(Object.keys(base).map(k=>[k,x[k]])) as StudioDraft;}
export function exportDraft(d:StudioDraft){
 if(!d.title.trim())throw new Error('Nhập tiêu đề.');if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(d.slug)||d.slug.length>100)throw new Error('Slug chỉ gồm chữ thường ASCII, số và dấu gạch nối.');
 if(!['vi','en'].includes(d.lang)||!worlds.some(w=>w===d.world))throw new Error('Ngôn ngữ hoặc chuyên mục không hợp lệ.');
 if(d.series&&!series.some(s=>s.id===d.series&&s.world===d.world))throw new Error('Series không thuộc chuyên mục.');
 if(d.seriesOrder&&(!d.series||!/^\d+$/.test(d.seriesOrder)||!Number.isSafeInteger(Number(d.seriesOrder))||Number(d.seriesOrder)<1))throw new Error('Thứ tự bài cần là số nguyên dương và có series.');
 const date=new Date(d.published+'T00:00:00Z');if(!/^\d{4}-\d{2}-\d{2}$/.test(d.published)||!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==d.published)throw new Error('Ngày không hợp lệ.');
 const q=(s:string)=>JSON.stringify(s);const lines=['---',`title: ${q(d.title.trim())}`,`published: ${d.published}`,`description: ${q(d.description)}`,`lang: ${q(d.lang)}`,`world: ${q(d.world)}`,'draft: true','toc: true'];
 if(d.image){if(!/^\/images\/luvich-media\/[a-f0-9]{64}\.(png|jpg|webp)$/.test(d.image))throw new Error('Ảnh bìa không hợp lệ.');lines.push(`image: ${q(d.image)}`);}
 if(d.series)lines.push(`series: ${q(d.series)}`);if(d.seriesOrder)lines.push(`seriesOrder: ${Number(d.seriesOrder)}`);if(d.translationKey.trim())lines.push(`translationKey: ${q(d.translationKey.trim())}`);
 return {filename:d.slug+'.md',markdown:[...lines,'---','',d.body,''].join('\n')};
}
